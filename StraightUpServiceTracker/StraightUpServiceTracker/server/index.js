import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import bcrypt from 'bcrypt';
import UserModel from './models/Users.js';
import VehicleModel from './models/Vehicles.js';
import ServiceModel from './models/Services.js';
import ServiceTypeModel from './models/ServiceTypes.js';

const app=express();

app.use(cors());
app.use(express.json());
const PORT=process.env.PORT || 3003;
// IMPORTANT: change this line back to  const conStr=process.env.CONSTR;  before you push to GitHub
const conStr=process.env.CONSTR;

// Default service rules, added once if the ServiceTypes collection is empty
const DEFAULT_SERVICE_TYPES=[
    {name:"Oil change",intervalKm:5000,intervalMonths:6},
    {name:"Tyre rotation",intervalKm:10000},
    {name:"Brake inspection",intervalMonths:12},
    {name:"Air filter",intervalKm:15000},
    {name:"Battery check",intervalMonths:24},
];


mongoose.connect(conStr).then(async()=>{
            console.log("Database connected..");
            if(await ServiceTypeModel.countDocuments()===0){
                await ServiceTypeModel.insertMany(DEFAULT_SERVICE_TYPES);
                console.log("Added default service types");
            }

            // Create the admin account once (email and password come from server/.env)
            const adminEmail=process.env.ADMIN_EMAIL;
            const adminPassword=process.env.ADMIN_PASSWORD;
            if(adminEmail && adminPassword){
                const admin=await UserModel.findOne({email:adminEmail});
                if(!admin){
                    await UserModel.create({email:adminEmail,uname:"Admin",password:await bcrypt.hash(adminPassword,10),role:"admin"});
                    console.log("Admin account created");
                }
                else if(admin.role!=="admin"){
                    admin.role="admin";
                    await admin.save();
                    console.log("Existing account promoted to admin");
                }
            }
        })
        .catch(err=>console.log(err));

app.listen(PORT,()=>{
    console.log("Server connected at port no "+PORT)
});

// Never send password hashes to the browser
const safeUser=(user)=>{
    const u=user.toObject();
    delete u.password;
    return u;
}

// Admin routes: the client sends the logged-in email in the "x-user-email" header.
// NOTE: this is a simple check for a student project, not real authentication (no tokens/sessions).
const requireAdmin=async(req,res,next)=>{
    try{
        const email=req.get("x-user-email");
        const user=email?await UserModel.findOne({email}):null;
        if(!user || user.role!=="admin")
            return res.status(403).send({message:"Admins only"});
        req.admin=user;
        next();
    }
    catch(error){
        res.status(500).send({message:"Could not check admin access"});
    }
}

/* ---------- Validation (runs before anything is saved) ---------- */
// Each function returns an error message if something is wrong.
// The models also check the allowed values and lengths.

// Tomorrow, because the user's time zone can be ahead of the server's
const isFuture=(date)=>new Date(date)>Date.now()+24*60*60*1000;

const checkUser=(user)=>{
    if(!user.uname || user.uname.length<3) return "Name must be at least 3 characters";
    if(user.password && (user.password.length<6 || user.password.length>25)) return "Password must be 6 to 25 characters";
}

const checkVehicle=(vehicle)=>{
    if(!vehicle.ownerEmail || !vehicle.make || !vehicle.model || !vehicle.plate) return "Make, model and plate are required";
    if(!(vehicle.year>=1950)) return "Enter a valid year";
    if(!(parseFloat(vehicle.mileage)>=0)) return "Mileage must be 0 or more";
    if(isFuture(vehicle.purchaseDate)) return "Purchase date can't be in the future";
}

const checkService=(service)=>{
    if(!service.ownerEmail || !service.vehicleId || !service.serviceType || !service.date) return "Vehicle, service type and date are required";
    if(!(parseFloat(service.mileage)>=0)) return "Mileage must be 0 or more";
    if(service.cost<0) return "Cost can't be negative";
    if(isFuture(service.date)) return "Service date can't be in the future";
    if(service.remind && !service.nextDate) return "Choose the next service date";
    if(service.remind && new Date(service.nextDate)<new Date(service.date)) return "Next service must be after the service date";
}

/* ---------- Users ---------- */

app.post("/login",async(req,res)=>{
    try{
        const {email,password}=req.body;
        const user=await UserModel.findOne({email:email});
        if(user){
            const match=await bcrypt.compare(password,user.password);
            if(!match)
                res.send({message:"Invalid Credentials"})
            else if(user.status==="Disabled")
                res.send({message:"This account has been disabled"})
            else
                res.send({user:safeUser(user),message:"success"})
        }
        else
            res.send({message:"User not found"});
    }
    catch(error){
        res.send(error);
    }
})


app.post("/register",async(req,res)=>{
    try{
        const {email,uname,password,profile}=req.body;
        if(!email || !password)
            return res.status(400).send({message:"Email and password are required"});
        const problem=checkUser(req.body);
        if(problem)
            return res.status(400).send({message:problem});
        const user=await UserModel.findOne({email:email});
        if(user){
            res.send({message:"User already exists.."})
        }
        else{
            const hpass=await bcrypt.hash(password,10);
            const newuser=new UserModel({email,password:hpass,uname,profile});
            await newuser.save();
            res.send({message:"User Registered"});
        }
    }
    catch(error){
        res.send(error);
    }
})


app.put("/updateProfile",async(req,res)=>{
    try{
        const {email,uname,password,profile}=req.body;
        const problem=checkUser(req.body);
        if(problem)
            return res.status(400).send({message:problem});
        const user=await UserModel.findOne({email:email});
        if(!user)
            return res.status(404).send({message:"User not found"});
        user.uname=uname;
        user.profile=profile;
        //only change the password if a new one was typed
        if(password)
            user.password=await bcrypt.hash(password,10);
        await user.save();
        res.send({user:safeUser(user),message:"Profile Updated"});
    }
    catch(error){
        res.status(500).send({message:"Unable to update the profile"});
    }
})

/* ---------- Vehicles ---------- */

app.get("/vehicles/:email",async(req,res)=>{
    try{
        const vehicles=await VehicleModel.find({ownerEmail:req.params.email});
        res.send({vehicles});
    }
    catch(error){
        res.status(500).send({message:"Could not load Vehicles"});
    }
})

app.post("/vehicles/addVehicle",async(req,res)=>{
    try{
        const {ownerEmail,make,model,year,plate,mileage,purchaseDate,fuelType,scheduleEnabled,photoUrl}=req.body;
        const problem=checkVehicle(req.body);
        if(problem)
            return res.status(400).send({message:problem});
        const name=[make,model,year].filter(Boolean).join(" ");
        const vehicle=new VehicleModel({
            ownerEmail,name,make,model,year,plate,
            mileage:Number(mileage)||0,
            startMileage:Number(mileage)||0,
            purchaseDate:purchaseDate||undefined,
            fuelType,scheduleEnabled,photoUrl
        });
        await vehicle.save();
        res.send({vehicle,message:"Vehicle added"});
    }
    catch(error){
        res.status(500).send({message:"Could not add vehicle"});
    }
})

app.put("/vehicles/:id",async(req,res)=>{
    try{
        const {make,model,year,plate,purchaseDate,fuelType,scheduleEnabled,photoUrl}=req.body;
        const problem=checkVehicle(req.body);
        if(problem)
            return res.status(400).send({message:problem});

        const vehicle=await VehicleModel.findOne({_id:req.params.id,ownerEmail:String(req.body.ownerEmail)});
        if(!vehicle)
            return res.status(404).send({message:"Vehicle not found"});

        const mileage=Number(req.body.mileage);
        if(mileage!==vehicle.mileage){
            // The mileage can't be lower than a service that is already logged
            const top=await ServiceModel.findOne({vehicleId:vehicle._id}).sort({mileage:-1});
            if(top && mileage<top.mileage)
                return res.status(400).send({message:`Mileage can't be lower than ${top.mileage} km, the highest in the service history`});
            vehicle.mileage=mileage;
            vehicle.editedMileage=mileage;
            if(vehicle.startMileage>mileage)
                vehicle.startMileage=mileage;
        }

        const name=[make,model,year].filter(Boolean).join(" ");
        vehicle.set({
            name,make,model,year,plate,
            purchaseDate:purchaseDate||undefined,
            fuelType,scheduleEnabled,photoUrl
        });
        await vehicle.save();
        res.send({vehicle,message:"Vehicle updated"});
    }
    catch(error){
        res.status(500).send({message:"Could not update vehicle"});
    }
})

app.delete("/vehicles/:id",async(req,res)=>{
    try{
        const ownerEmail=String(req.body?.ownerEmail||"");
        const vehicle=await VehicleModel.findOneAndDelete({_id:req.params.id,ownerEmail});
        if(!vehicle)
            return res.status(404).send({message:"Vehicle not found"});
        // Its service history goes with it
        await ServiceModel.deleteMany({vehicleId:vehicle._id});
        res.send({vehicleId:vehicle._id,message:"Vehicle deleted"});
    }
    catch(error){
        res.status(500).send({message:"Could not delete vehicle"});
    }
})

/* ---------- Services ---------- */

app.get("/services/:email",async(req,res)=>{
    try{
        const services=await ServiceModel.find({ownerEmail:req.params.email}).sort({date:-1});
        res.send({services});
    }
    catch(error){
        res.status(500).send({message:"Could not load services"});
    }
})

app.post("/services/addService",async(req,res)=>{
    try{
        const {ownerEmail,vehicleId,serviceType,date,mileage,cost,doneAt,remind,nextDate,notes}=req.body;
        const problem=checkService(req.body);
        if(problem)
            return res.status(400).send({message:problem});

        const vehicle=await VehicleModel.findOne({_id:vehicleId,ownerEmail});
        if(!vehicle)
            return res.status(404).send({message:"Vehicle not found"});

        const service=new ServiceModel({
            ownerEmail,vehicleId,serviceType,date,
            mileage:Number(mileage),
            cost:Number(cost)||0,
            doneAt,
            remind:!!remind,
            nextDate:remind && nextDate?nextDate:undefined,
            notes
        });
        await service.save();

        // Keep the vehicle's mileage up to date
        if(Number(mileage)>vehicle.mileage){
            vehicle.mileage=Number(mileage);
            await vehicle.save();
        }
        res.send({service,vehicle,message:"Service logged"});
    }
    catch(error){
        res.status(500).send({message:"Could not log service"});
    }
})

// After a service is edited or deleted, work out the vehicle's mileage again:
// the highest of its starting (or last edited) mileage and the mileages in its service history
const recalculateMileage=async(vehicle)=>{
    const top=await ServiceModel.findOne({vehicleId:vehicle._id}).sort({mileage:-1});
    // Older vehicles may have no starting mileage, so never lower those
    const base=vehicle.editedMileage ?? vehicle.startMileage ?? vehicle.mileage ?? 0;
    vehicle.mileage=Math.max(base,top?.mileage ?? 0);
    await vehicle.save();
}

app.put("/services/:id",async(req,res)=>{
    try{
        const {vehicleId,serviceType,date,mileage,cost,doneAt,remind,nextDate,notes}=req.body;
        const ownerEmail=String(req.body.ownerEmail||"");
        const problem=checkService(req.body);
        if(problem)
            return res.status(400).send({message:problem});

        const service=await ServiceModel.findOne({_id:req.params.id,ownerEmail});
        if(!service)
            return res.status(404).send({message:"Service not found"});
        const vehicle=await VehicleModel.findOne({_id:String(vehicleId),ownerEmail});
        if(!vehicle)
            return res.status(404).send({message:"Vehicle not found"});

        const oldVehicleId=String(service.vehicleId);
        service.set({
            vehicleId:vehicle._id,serviceType,date,
            mileage:Number(mileage),
            cost:Number(cost)||0,
            doneAt,
            remind:!!remind,
            nextDate:remind && nextDate?nextDate:undefined,
            notes
        });
        await service.save();

        const vehicles=[vehicle];
        // If the service was moved to another vehicle, the old one changes too
        if(oldVehicleId!==String(vehicle._id)){
            const oldVehicle=await VehicleModel.findOne({_id:oldVehicleId,ownerEmail});
            if(oldVehicle) vehicles.push(oldVehicle);
        }
        for(const v of vehicles)
            await recalculateMileage(v);
        res.send({service,vehicles,message:"Service updated"});
    }
    catch(error){
        res.status(500).send({message:"Could not update service"});
    }
})

app.delete("/services/:id",async(req,res)=>{
    try{
        const ownerEmail=String(req.body?.ownerEmail||"");
        const service=await ServiceModel.findOneAndDelete({_id:req.params.id,ownerEmail});
        if(!service)
            return res.status(404).send({message:"Service not found"});

        const vehicle=await VehicleModel.findOne({_id:service.vehicleId,ownerEmail});
        if(vehicle)
            await recalculateMileage(vehicle);
        res.send({serviceId:service._id,vehicles:vehicle?[vehicle]:[],message:"Service deleted"});
    }
    catch(error){
        res.status(500).send({message:"Could not delete service"});
    }
})

/* ---------- Service schedule ---------- */
// Works out what service is due next for each vehicle:
//  - If the latest service of a type has a "Remind me" date, that date is used.
//  - Otherwise it is the latest service of that type (or the day the vehicle was added)
//    plus the interval in months and/or km set by the admin.

const getStatus=(dueDate,dueKm,mileage)=>{
    const daysLeft=dueDate?(new Date(dueDate)-Date.now())/86400000:Infinity;
    const kmLeft=dueKm?dueKm-mileage:Infinity;
    if(daysLeft<0 || kmLeft<=0) return "Overdue";
    if(daysLeft<=30 || kmLeft<=1000) return "Due soon";
    return "On track";
}

// "services" must be sorted newest first
const buildSchedule=(vehicle,services,serviceTypes)=>{
    const history=services.filter((s)=>String(s.vehicleId)===String(vehicle._id));
    // The admin's service types, plus any other service logged for this vehicle (e.g. "Brake pads")
    const names=new Set([...serviceTypes.map((t)=>t.name),...history.map((s)=>s.serviceType)]);
    const schedule=[];

    for(const name of names){
        const type=serviceTypes.find((t)=>t.name===name);
        const last=history.find((s)=>s.serviceType===name);
        let dueDate=null, dueKm=null;

        if(last?.remind && last.nextDate)
            dueDate=last.nextDate;
        else if(type && vehicle.scheduleEnabled!==false){
            if(type.intervalMonths){
                dueDate=new Date(last?last.date:vehicle.createdAt||Date.now());
                dueDate.setMonth(dueDate.getMonth()+type.intervalMonths);
            }
            if(type.intervalKm)
                dueKm=(last?last.mileage:vehicle.startMileage ?? vehicle.mileage)+type.intervalKm;
        }

        if(dueDate || dueKm)
            schedule.push({vehicleId:vehicle._id,service:name,dueDate,dueKm,status:getStatus(dueDate,dueKm,vehicle.mileage)});
    }
    return schedule;
}

// Not saved in the database, because the status changes as the days pass
app.get("/schedule/:email",async(req,res)=>{
    try{
        const ownerEmail=req.params.email;
        const vehicles=await VehicleModel.find({ownerEmail});
        const services=await ServiceModel.find({ownerEmail}).sort({date:-1,createdAt:-1});
        const serviceTypes=await ServiceTypeModel.find().sort({name:1});

        // Most urgent first: by status, then by due date (items with only a mileage go last)
        const order=["Overdue","Due soon","On track"];
        const time=(item)=>item.dueDate?new Date(item.dueDate).getTime():Number.MAX_SAFE_INTEGER;
        const schedule=vehicles.flatMap((v)=>buildSchedule(v,services,serviceTypes))
            .sort((a,b)=>order.indexOf(a.status)-order.indexOf(b.status) || time(a)-time(b));
        res.send({schedule});
    }
    catch(error){
        res.status(500).send({message:"Could not load the service schedule"});
    }
})

/* ---------- Service types ---------- */

app.get("/servicetypes",async(req,res)=>{
    try{
        const serviceTypes=await ServiceTypeModel.find().sort({name:1});
        res.send({serviceTypes});
    }
    catch(error){
        res.status(500).send({message:"Could not load service types"});
    }
})

/* ---------- Admin ---------- */

app.get("/admin/stats",requireAdmin,async(req,res)=>{
    try{
        const [users,vehicles,services]=await Promise.all([
            UserModel.countDocuments(),
            VehicleModel.countDocuments(),
            ServiceModel.countDocuments()
        ]);
        res.send({users,vehicles,services});
    }
    catch(error){
        res.status(500).send({message:"Could not load stats"});
    }
})

app.get("/admin/users",requireAdmin,async(req,res)=>{
    try{
        const users=await UserModel.find().select("-password").sort({uname:1});
        res.send({users});
    }
    catch(error){
        res.status(500).send({message:"Could not load users"});
    }
})

app.put("/admin/users/:id/status",requireAdmin,async(req,res)=>{
    try{
        const {status}=req.body;
        if(!["Active","Disabled"].includes(status))
            return res.status(400).send({message:"Invalid status"});
        if(String(req.admin._id)===req.params.id)
            return res.status(400).send({message:"You cannot disable your own account"});
        const user=await UserModel.findByIdAndUpdate(req.params.id,{status},{returnDocument:"after"}).select("-password");
        if(!user)
            return res.status(404).send({message:"User not found"});
        res.send({user});
    }
    catch(error){
        res.status(500).send({message:"Could not update user"});
    }
})

const cleanInterval=(v)=>(v===""||v===null||v===undefined)?undefined:Number(v);

app.post("/admin/servicetypes",requireAdmin,async(req,res)=>{
    try{
        const name=(req.body.name||"").trim();
        const intervalKm=cleanInterval(req.body.intervalKm);
        const intervalMonths=cleanInterval(req.body.intervalMonths);
        if(!name || (!intervalKm && !intervalMonths))
            return res.status(400).send({message:"Name and at least one interval are required"});
        if(intervalKm<0 || intervalMonths<0)
            return res.status(400).send({message:"Intervals can't be negative"});
        if(await ServiceTypeModel.findOne({name}))
            return res.status(400).send({message:"That service type already exists"});
        const serviceType=await ServiceTypeModel.create({name,intervalKm,intervalMonths});
        res.send({serviceType});
    }
    catch(error){
        res.status(500).send({message:"Could not add service type"});
    }
})

app.put("/admin/servicetypes/:id",requireAdmin,async(req,res)=>{
    try{
        const intervalKm=cleanInterval(req.body.intervalKm);
        const intervalMonths=cleanInterval(req.body.intervalMonths);
        if(!intervalKm && !intervalMonths)
            return res.status(400).send({message:"At least one interval is required"});
        if(intervalKm<0 || intervalMonths<0)
            return res.status(400).send({message:"Intervals can't be negative"});
        const update={$set:{},$unset:{}};
        intervalKm?update.$set.intervalKm=intervalKm:update.$unset.intervalKm="";
        intervalMonths?update.$set.intervalMonths=intervalMonths:update.$unset.intervalMonths="";
        const serviceType=await ServiceTypeModel.findByIdAndUpdate(req.params.id,update,{returnDocument:"after"});
        if(!serviceType)
            return res.status(404).send({message:"Service type not found"});
        res.send({serviceType});
    }
    catch(error){
        res.status(500).send({message:"Could not update service type"});
    }
})