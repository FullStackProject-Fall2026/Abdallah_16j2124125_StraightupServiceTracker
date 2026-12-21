import mongoose from "mongoose";

// One logged service (oil change, brake pads, ...) for one vehicle
const ServiceSchema=mongoose.Schema({
    ownerEmail:{type:String,required:true},
    vehicleId:{type:mongoose.Schema.Types.ObjectId,ref:"Vehicles",required:true},
    serviceType:{type:String,required:true},
    date:{type:Date,required:true},
    mileage:{type:Number,required:true},
    cost:{type:Number,default:0},
    doneAt:{type:String,enum:["Workshop","Dealer","Self"],default:"Workshop"},
    remind:{type:Boolean,default:false},
    nextDate:{type:Date},
    notes:{type:String,default:"",maxlength:500}
},{timestamps:true});

const ServiceModel=mongoose.model("Services",ServiceSchema,"Services");
export default ServiceModel;
