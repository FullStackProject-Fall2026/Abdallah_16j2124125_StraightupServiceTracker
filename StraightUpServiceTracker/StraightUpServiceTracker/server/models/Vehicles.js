import mongoose from "mongoose";

const VehicleSchema=mongoose.Schema({
    ownerEmail:{type:String,required:true},
    name:{type:String,required:true},      // "Toyota Hilux 2019" (built from make, model and year)
    make:{type:String,default:""},
    model:{type:String,default:""},
    year:{type:Number},
    plate:{type:String,required:true},
    mileage:{type:Number,default:0},
    startMileage:{type:Number},            // mileage when the vehicle was added, used as the schedule starting point
    editedMileage:{type:Number},           // mileage typed by the owner when editing the vehicle
    purchaseDate:{type:Date},
    fuelType:{type:String,enum:["Petrol","Diesel","Hybrid","Electric"],default:"Petrol"},
    scheduleEnabled:{type:Boolean,default:true},
    photoUrl:{type:String,default:"",trim:true,match:/^https?:\/\//}
},{timestamps:true});

const VehicleModel=mongoose.model("Vehicles",VehicleSchema,"Vehicles");
export default VehicleModel;
