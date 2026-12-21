import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVehicles } from '../features/VehicleSlice';
import { fetchServices, fetchServiceTypes, fetchSchedule } from '../features/ServiceSlice';

// Loads the logged-in user's vehicles, services, service schedule and the service types.
// Used by every page that shows garage data.
const useGarageData=()=>{
    const email=useSelector((state)=>state.user.user?.email);
    const vehicles=useSelector((state)=>state.vehicles.vehicles);
    const vehiclesLoading=useSelector((state)=>state.vehicles.isLoading);
    const {services,serviceTypes,schedule,isLoading:servicesLoading}=useSelector((state)=>state.services);
    const dispatch=useDispatch();

    useEffect(()=>{
        if(email){
            dispatch(fetchVehicles(email));
            dispatch(fetchServices(email));
            dispatch(fetchServiceTypes());
            dispatch(fetchSchedule(email));
        }
    },[email,dispatch]);

    return {email,vehicles,services,serviceTypes,schedule,vehiclesLoading,servicesLoading};
}
export default useGarageData;
