import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import { API } from '../api';
import { addService, updateService, deleteService } from './ServiceSlice';

export const fetchVehicles=createAsyncThunk("vehicles/fetch",async(email,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${API}/vehicles/${encodeURIComponent(email)}`);
        return response.data.vehicles;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not load vehicles");
    }
});

export const addVehicles=createAsyncThunk("vehicles/add",async(vdata,{rejectWithValue})=>{
    try{
        const response=await axios.post(`${API}/vehicles/addVehicle`,vdata);
        return response.data.vehicle;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not add vehicle");
    }
})

export const updateVehicle=createAsyncThunk("vehicles/update",async({id,...vdata},{rejectWithValue})=>{
    try{
        const response=await axios.put(`${API}/vehicles/${id}`,vdata);
        return response.data.vehicle;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not update vehicle");
    }
});

export const deleteVehicle=createAsyncThunk("vehicles/delete",async({id,ownerEmail},{rejectWithValue})=>{
    try{
        const response=await axios.delete(`${API}/vehicles/${id}`,{data:{ownerEmail}});
        return response.data.vehicleId;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Could not delete vehicle");
    }
});


// Editing or deleting a service can change the mileage of one or two vehicles
const replaceVehicles=(state,action)=>{
    action.payload.vehicles.forEach((updated)=>{
        const i=state.vehicles.findIndex((v)=>v._id===updated._id);
        if(i>=0)
            state.vehicles[i]=updated;
    });
}

const initialState={
    vehicles:[],
    isLoading:false,
    isSuccess:false,
    isError:false,
    message:""
}

export const VehicleSlice=createSlice({
    name:"vehicles",
    initialState,
    reducers:{
        resetVehicles:()=>initialState
    },
    extraReducers:(builder)=>{
        builder.addCase(fetchVehicles.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
        })
        .addCase(fetchVehicles.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.vehicles=action.payload;
        })
        .addCase(fetchVehicles.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        
        .addCase(addVehicles.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.vehicles.push(action.payload);
        })
        .addCase(addVehicles.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(updateVehicle.fulfilled,(state,action)=>{
            const updated=action.payload;
            state.vehicles=state.vehicles.map((v)=>v._id===updated._id?updated:v);
        })
        .addCase(deleteVehicle.fulfilled,(state,action)=>{
            state.vehicles=state.vehicles.filter((v)=>v._id!==action.payload);
        })
        // Logging a service can raise the vehicle's mileage, so update it here too
        .addCase(addService.fulfilled,(state,action)=>{
            const updated=action.payload.vehicle;
            const i=state.vehicles.findIndex((v)=>v._id===updated._id);
            if(i>=0)
                state.vehicles[i]=updated;
        })
        .addCase(updateService.fulfilled,replaceVehicles)
        .addCase(deleteService.fulfilled,replaceVehicles)
    }
});
export const {resetVehicles}=VehicleSlice.actions;
export default VehicleSlice.reducer;
