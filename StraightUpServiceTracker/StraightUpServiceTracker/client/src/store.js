import { configureStore } from "@reduxjs/toolkit";
import UserSlice from "./features/UserSlice";
import VehicleSlice from "./features/VehicleSlice";
import ServiceSlice from "./features/ServiceSlice";
import WorkshopSlice from "./features/WorkshopSlice";

export const store=configureStore({
    reducer:{
        user:UserSlice,
        vehicles:VehicleSlice,
        services:ServiceSlice,
        workshops:WorkshopSlice
    }
});
