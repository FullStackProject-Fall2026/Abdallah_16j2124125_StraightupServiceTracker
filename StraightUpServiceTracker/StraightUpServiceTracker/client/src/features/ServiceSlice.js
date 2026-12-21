import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import { API } from '../api';

export const fetchServices=createAsyncThunk("services/fetch",async(email,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${API}/services/${encodeURIComponent(email)}`);
        return response.data.services;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not load services");
    }
});

export const addService=createAsyncThunk("services/add",async(sdata,{rejectWithValue})=>{
    try{
        const response=await axios.post(`${API}/services/addService`,sdata);
        return response.data;   // {service, vehicle}
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not log service");
    }
});

export const updateService=createAsyncThunk("services/update",async({id,...sdata},{rejectWithValue})=>{
    try{
        const response=await axios.put(`${API}/services/${id}`,sdata);
        return response.data;   // {service, vehicles}
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not update service");
    }
});

export const deleteService=createAsyncThunk("services/delete",async({id,ownerEmail},{rejectWithValue})=>{
    try{
        const response=await axios.delete(`${API}/services/${id}`,{data:{ownerEmail}});
        return response.data;   // {serviceId, vehicles}
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not delete service");
    }
});

export const fetchServiceTypes=createAsyncThunk("services/fetchTypes",async(_,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${API}/servicetypes`);
        return response.data.serviceTypes;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not load service types");
    }
});

// The server works out what is due next, most urgent first
export const fetchSchedule=createAsyncThunk("services/fetchSchedule",async(email,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${API}/schedule/${encodeURIComponent(email)}`);
        return response.data.schedule;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not load the service schedule");
    }
});

const initialState={
    services:[],
    schedule:[],
    serviceTypes:[],
    isLoading:false,
    isError:false,
    message:""
}

export const ServiceSlice=createSlice({
    name:"services",
    initialState,
    reducers:{
        resetServices:()=>initialState,
        setServiceTypes:(state,action)=>{
            state.serviceTypes=action.payload;
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(fetchServices.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
        })
        .addCase(fetchServices.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.services=action.payload;
        })
        .addCase(fetchServices.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })

        .addCase(addService.fulfilled,(state,action)=>{
            state.services.unshift(action.payload.service);
        })
        .addCase(updateService.fulfilled,(state,action)=>{
            const updated=action.payload.service;
            state.services=state.services.map((s)=>s._id===updated._id?updated:s);
        })
        .addCase(deleteService.fulfilled,(state,action)=>{
            state.services=state.services.filter((s)=>s._id!==action.payload.serviceId);
        })
        .addCase(fetchServiceTypes.fulfilled,(state,action)=>{
            state.serviceTypes=action.payload;
        })
        .addCase(fetchSchedule.fulfilled,(state,action)=>{
            state.schedule=action.payload;
        })
    }
});
export const {resetServices,setServiceTypes}=ServiceSlice.actions;
export default ServiceSlice.reducer;
