import mongoose from "mongoose";

// Service rules managed by the admin, e.g. "Oil change every 5,000 km or 6 months"
const ServiceTypeSchema=mongoose.Schema({
    name:{type:String,required:true,unique:true},
    intervalKm:{type:Number},
    intervalMonths:{type:Number}
});

const ServiceTypeModel=mongoose.model("ServiceTypes",ServiceTypeSchema,"ServiceTypes");
export default ServiceTypeModel;
