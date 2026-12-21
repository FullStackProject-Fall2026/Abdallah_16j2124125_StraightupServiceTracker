import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import { API } from '../api';

export const login=createAsyncThunk("user/login",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.post(`${API}/login`,udata);
        if(response.data.user)
            return response.data;
        else
            return rejectWithValue(response?.data?.message||"Invalid Credentials");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Invalid Credentials");
    }
});

export const register=createAsyncThunk("user/register",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.post(`${API}/register`,udata);
    
        if(response.data.message=="User Registered")
            return response.data;
        else
            return rejectWithValue(response?.data?.message||"Error in Registration");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Error in Registration");
    }
});

export const updateProfile=createAsyncThunk("user/updateProfile",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.put(`${API}/updateProfile`,udata);
        return response.data;
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to update the profile");
    }
});

const initialState={
    user:{},
    isLoading:false,
    isSucess:false,
    isError:false,
    message:"",
    notice:"" //success message shown after login and sign up
}
export const UserSlice=createSlice({
    name:"user",
    initialState,
    reducers:{
        resetStatus:(state)=>{
            state.user={};
            state.notice="";
            state.isLoading=false;
            state.isSucess=false;
            state.isError=false;
            state.message="";
        },
        clearNotice:(state)=>{
            state.notice="";
        },
        //same as resetStatus but keeps you logged in
        resetProfileStatus:(state)=>{
            state.isLoading=false;
            state.isSucess=false;
            state.isError=false;
            state.message="";
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(login.pending,(state)=>{
            state.isLoading=true;
        })
        .addCase(login.fulfilled,(state,action)=>{
            state.notice="Logged in successfully";
            state.isLoading=false;
            state.user=action.payload.user;
            state.message=action.payload.message;
            state.isSucess=true;
        })
        .addCase(login.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(register.pending,(state)=>{
            state.isLoading=true;
        })
        .addCase(register.fulfilled,(state,action)=>{
            state.notice="Account created successfully. Please log in.";
            state.isLoading=false;
            state.message=action.payload.message;
            state.isSucess=true;
        })
        .addCase(register.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(updateProfile.pending,(state)=>{
            state.isLoading=true;
        })
        .addCase(updateProfile.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.user=action.payload.user;
            state.message=action.payload.message;
            state.isSucess=true;
        })
        .addCase(updateProfile.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
    }
});

export const {resetStatus,resetProfileStatus,clearNotice}=UserSlice.actions;
export default UserSlice.reducer;
