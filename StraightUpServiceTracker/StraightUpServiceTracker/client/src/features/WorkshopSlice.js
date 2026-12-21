import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

// Free OpenStreetMap data (no API key). If the first server is busy we try the second one.
const OVERPASS_SERVERS=[
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter"
];

// Turn one OpenStreetMap result into the shape our page uses
const toWorkshop=(el)=>{
    const t=el.tags||{};
    const services=Object.keys(t)
        .filter((k)=>k.startsWith("service:vehicle:") && t[k]==="yes")
        .map((k)=>k.replace("service:vehicle:","").replace(/_/g," "));
    const kind=t.shop==="tyres"?"Tyre shop":"Car repair";
    return {
        id:`${el.type}/${el.id}`,
        name:t.name||t["name:en"]||t.brand||"Car workshop",
        info:t.description||(services.length?`${kind}: ${services.join(", ")}`:kind),
        address:[t["addr:street"],t["addr:city"]].filter(Boolean).join(", "),
        hours:t.opening_hours||"",
        phone:t.phone||t["contact:phone"]||"",
        lat:el.lat??el.center?.lat,
        lng:el.lon??el.center?.lon
    };
}

// wait a little before trying again (stops early if the page cancels the search)
const wait=(ms,signal)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(resolve,ms);
    signal.addEventListener("abort",()=>{
        clearTimeout(timer);
        reject(new Error("cancelled"));
    });
});

// wdata = {lat, lng, radius}  (radius in km)
export const getWorkshops=createAsyncThunk("workshops/getWorkshops",async(wdata,{rejectWithValue,signal})=>{
    const m=Math.round(wdata.radius*1000);
    const around=`(around:${m},${wdata.lat},${wdata.lng})`;
    const query=`[out:json][timeout:40];(nwr["shop"="car_repair"]${around};nwr["amenity"="car_repair"]${around};nwr["shop"="tyres"]${around};);out tags center 1000;`;
    let reason="";
    // The free servers are often busy, so we try up to 4 times, switching servers
    for(let attempt=0;attempt<4;attempt++){
        if(attempt>0) await wait(attempt*1500,signal);
        try{
            const response=await axios.post(OVERPASS_SERVERS[attempt%2],new URLSearchParams({data:query}),{signal,timeout:45000});
            const elements=response.data.elements||[];
            if(response.data.remark && elements.length===0) throw new Error("busy");
            return elements.map(toWorkshop).filter((w)=>w.lat!=null && w.lng!=null);
        }
        catch(error){
            if(axios.isCancel(error)) throw error;   // page asked to stop
            reason=error.message==="busy"
                ?"the server is busy"
                :error.response?.status?`error ${error.response.status}`:"no answer from the server";
        }
    }
    return rejectWithValue(`Could not load the workshops (${reason}). Try again in a minute.`);
});

const initialState={
    workshops:[],
    isLoading:false,
    isError:false,
    message:""
}

export const WorkshopSlice=createSlice({
    name:"workshops",
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder.addCase(getWorkshops.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
        })
        .addCase(getWorkshops.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.workshops=action.payload;
        })
        .addCase(getWorkshops.rejected,(state,action)=>{
            if(action.meta.aborted) return;   // a newer search replaced this one
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload||"Unable to load the workshops";
        })
    }
});

export default WorkshopSlice.reducer;