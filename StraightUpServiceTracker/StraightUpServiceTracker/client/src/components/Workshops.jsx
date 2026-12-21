import {Alert, Button, Col, Container, Row} from 'reactstrap';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Header from './Header';
import { getWorkshops } from '../features/WorkshopSlice';

// Used when the browser can't give us the location (same fallback as SharePost)
const MUSCAT={lat:23.580395942002625,lng:58.43286636759768};

// We search once around the user for the biggest distance on the slider.
// Moving the slider only filters what we already loaded, so it needs no new search.
const MAX_KM=150;

// Remember the last location so a page refresh still shows the workshops
const readSavedCoords=()=>{
    try{
        const saved=JSON.parse(sessionStorage.getItem("workshopCoords"));
        if(saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng))
            return saved;
    }
    catch(error){
        console.log(error);
    }
    return null;
}

// Straight line distance between two points in km (haversine)
const distanceKm=(a,b)=>{
    const rad=(d)=>d*Math.PI/180;
    const dLat=rad(b.lat-a.lat);
    const dLng=rad(b.lng-a.lng);
    const x=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;
    return 6371*2*Math.asin(Math.sqrt(x));
}

const Workshops=()=>{
    const {workshops,isLoading,isError,message}=useSelector((state)=>state.workshops);
    const dispatch=useDispatch();
    const [coords,setCoords]=useState(readSavedCoords);
    const [radius,setRadius]=useState(10);
    const [status,setStatus]=useState("");
    const [selected,setSelected]=useState(null);

    // One search whenever the location is set
    useEffect(()=>{
        if(!coords) return;
        let request;
        const timer=setTimeout(()=>{
            request=dispatch(getWorkshops({lat:coords.lat,lng:coords.lng,radius:MAX_KM}));
        },300);
        return ()=>{
            clearTimeout(timer);
            if(request) request.abort();
        };
    },[dispatch,coords]);

    const saveCoords=(c)=>{
        setCoords(c);
        try{
            sessionStorage.setItem("workshopCoords",JSON.stringify(c));
        }
        catch(error){
            console.log(error);
        }
    }

    const findMyLocation=()=>{
        setSelected(null);
        if(!navigator.geolocation){
            saveCoords(MUSCAT);
            setStatus("Your browser does not support location. Showing Muscat instead.");
            return;
        }
        setStatus("Finding your location...");
        navigator.geolocation.getCurrentPosition(
            (pos)=>{
                saveCoords({lat:pos.coords.latitude,lng:pos.coords.longitude});
                setStatus("");
            },
            ()=>{
                saveCoords(MUSCAT);
                setStatus("Could not get your location. Showing Muscat instead.");
            },
            {enableHighAccuracy:true,timeout:10000}
        );
    }

    // Workshops inside the chosen distance, nearest first
    const nearby=coords
        ?workshops
            .map((w)=>({...w,distance:distanceKm(coords,w)}))
            .filter((w)=>w.distance<=radius)
            .sort((a,b)=>a.distance-b.distance)
        :[];

    // Google Maps embed (same idea as the iframe in Posts)
    const chosen=nearby.find((w)=>w.id===selected);
    const mapSrc=chosen
        ?`https://maps.google.com/maps?q=${chosen.lat},${chosen.lng}&hl=en&output=embed`
        :coords
            ?`https://maps.google.com/maps?q=car+repair+near+${coords.lat},${coords.lng}&hl=en&output=embed`
            :null;

    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <h1 className='page-title'>Workshops near you</h1>
                <p className='page-sub mb-4'>Uses your device location to find car service centres close by.</p>

                <div className='card-box toolbar mb-4'>
                    <Button className='btn-main' onClick={findMyLocation}>Use my location</Button>
                    <label className='filter-label fw-semibold'>
                        Within {radius} km
                        <input type='range' className='form-range' min='1' max={MAX_KM} step='1'
                            value={radius} onChange={(e)=>setRadius(Number(e.target.value))}/>
                    </label>
                    <span className='location-text'>
                        {status||(coords
                            ?`Location found: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                            :"Location not set yet")}
                    </span>
                </div>

                {isError && <Alert color='danger'>{message}</Alert>}

                <Row className='g-4'>
                    <Col lg='8'>
                        <div className='map-area' style={{padding:0,overflow:'hidden'}}>
                            {mapSrc
                                ?<iframe title="Workshops map" src={mapSrc} width="100%" height="480"
                                    style={{border:0}} loading="lazy"/>
                                :"Press \"Use my location\" to see the map."}
                        </div>
                    </Col>
                    <Col lg='4'>
                        {!coords && <p className='location-text'>Press "Use my location" to list the workshops around you.</p>}
                        {coords && isLoading && <p className='location-text'>Loading workshops...</p>}
                        {coords && !isLoading && !isError && (
                            <p className='location-text'>
                                {nearby.length===0
                                    ?`No workshops found within ${radius} km. Slide the distance up.`
                                    :`${nearby.length} workshops within ${radius} km${nearby.length>100?" (showing the nearest 100)":""}`}
                            </p>
                        )}
                        <div style={{maxHeight:480,overflowY:'auto'}}>
                            {nearby.slice(0,100).map((w)=>(
                                <div className='card-box workshop-card mb-3' key={w.id}
                                    style={selected===w.id?{borderColor:'var(--accent)'}:undefined}>
                                    <div className='d-flex justify-content-between align-items-baseline'>
                                        <h3 className='workshop-name'>{w.name}</h3>
                                        <span className='fw-semibold'>{w.distance.toFixed(1)} km</span>
                                    </div>
                                    <p className='reminder-detail mb-1'>{w.info}</p>
                                    {w.address && <p className='reminder-detail mb-1'>{w.address}</p>}
                                    {w.hours && <p className='reminder-detail mb-1'>Hours: {w.hours}</p>}
                                    {w.phone && <p className='reminder-detail mb-1'>Phone: {w.phone}</p>}
                                    <div className='d-flex gap-3 mt-2'>
                                        <button type='button' className='switch-link border-0 bg-transparent p-0'
                                            onClick={()=>setSelected(w.id)}>View on map</button>
                                        <a href={`https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lng}&destination=${w.lat},${w.lng}&travelmode=driving`}
                                            target="_blank" rel="noreferrer" className='switch-link'>Get directions</a>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {coords && <p className='location-text mt-2'>Workshop data from OpenStreetMap contributors.</p>}
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default Workshops;