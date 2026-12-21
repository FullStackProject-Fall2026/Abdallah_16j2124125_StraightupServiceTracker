import {Button, Col, Container, Row, Alert} from 'reactstrap';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import Header from './Header';
import useGarageData from '../hooks/useGarageData';
import { addVehicles, updateVehicle } from '../features/VehicleSlice';
import { VehicleValidation } from '../validations/VehicleValidation';
import PhotoPicker from './PhotoPicker';

const thisYear=new Date().getFullYear();
const YEARS=Array.from({length:thisYear-1950+2},(_,i)=>thisYear+1-i);
const FUEL_TYPES=["Petrol","Diesel","Hybrid","Electric"];

// Used for both adding a new vehicle and editing one (/edit-vehicle/:id)
const AddVehicle=()=>{
    const {id}=useParams();
    const {email,vehicles,vehiclesLoading}=useGarageData();
    const navigate=useNavigate();
    const dispatch=useDispatch();
    const [error,setError]=useState("");

    const vehicle=id?vehicles.find((v)=>v._id===id):null;
    const backTo=id?`/vehicle/${id}`:"/home";

    const initialValues={
        make:vehicle?.make||"",
        model:vehicle?.model||"",
        year:String(vehicle?.year||thisYear),
        plate:vehicle?.plate||"",
        mileage:String(vehicle?.mileage??""),
        purchaseDate:vehicle?.purchaseDate?vehicle.purchaseDate.slice(0,10):"",
        fuelType:vehicle?.fuelType||"Petrol",
        scheduleEnabled:vehicle?.scheduleEnabled??true,
        photoUrl:vehicle?.photoUrl||""
    };

    const handleSubmit=async(values)=>{
        setError("");
        try{
            const vdata={
                ...values,
                ownerEmail:email,
                year:Number(values.year),
                mileage:Number(values.mileage),
                purchaseDate:values.purchaseDate||null
            };
            const saved=await dispatch(id?updateVehicle({id,...vdata}):addVehicles(vdata)).unwrap();
            navigate(`/vehicle/${saved._id}`);
        }
        catch(err){
            setError(err);
        }
    }

    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <Row className='justify-content-center'>
                    <Col lg='7' xl='6'>
                        <Link to={backTo} className='back-link'>{id?"Back to vehicle":"Back to Garage"}</Link>
                        <h1 className='page-title mb-4'>{id?"Edit vehicle":"Add a vehicle"}</h1>
                        <div className='card-box form-card'>
                            {error && <Alert color='danger'>{error}</Alert>}
                            {id && !vehicle?(
                                <p className='mb-0'>{vehiclesLoading?"Loading vehicle...":"Vehicle not found."}</p>
                            ):(
                            <Formik
                                initialValues={initialValues}
                                validationSchema={VehicleValidation}
                                onSubmit={handleSubmit}
                            >
                                {({isSubmitting})=>(
                                    <Form noValidate>
                                        <Row className='g-3'>
                                            <Col sm='6'>
                                                <label htmlFor='make' className='field-label'>Make</label>
                                                <Field id='make' name='make' className='form-control' placeholder='Toyota'/>
                                                <ErrorMessage name='make' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='model' className='field-label'>Model</label>
                                                <Field id='model' name='model' className='form-control' placeholder='Hilux'/>
                                                <ErrorMessage name='model' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='year' className='field-label'>Year</label>
                                                <Field as='select' id='year' name='year' className='form-select'>
                                                    {YEARS.map((y)=><option key={y} value={y}>{y}</option>)}
                                                </Field>
                                                <ErrorMessage name='year' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='plate' className='field-label'>Plate number</label>
                                                <Field id='plate' name='plate' className='form-control' placeholder='1234 AB'/>
                                                <ErrorMessage name='plate' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='mileage' className='field-label'>Current mileage (km)</label>
                                                <Field id='mileage' name='mileage' type='number' min='0' className='form-control' placeholder='86400'/>
                                                <ErrorMessage name='mileage' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='purchaseDate' className='field-label'>Purchase date</label>
                                                <Field id='purchaseDate' name='purchaseDate' type='date' className='form-control'/>
                                                <ErrorMessage name='purchaseDate' component='p' className='field-error'/>
                                            </Col>
                                            <Col xs='12'>
                                                <span className='field-label'>Fuel type</span>
                                                <div className='radio-row' role='group' aria-label='Fuel type'>
                                                    {FUEL_TYPES.map((f)=>(
                                                        <label key={f} className='radio-option'>
                                                            <Field type='radio' name='fuelType' value={f} className='form-check-input'/>
                                                            {f}
                                                        </label>
                                                    ))}
                                                </div>
                                            </Col>
                                            <Col xs='12'>
                                                <PhotoPicker name='photoUrl' label='Photo URL (optional)'/>
                                            </Col>
                                            <Col xs='12'>
                                                <label className='radio-option'>
                                                    <Field type='checkbox' name='scheduleEnabled' className='form-check-input'/>
                                                    Generate a service schedule for this vehicle
                                                </label>
                                            </Col>
                                        </Row>
                                        <div className='form-actions'>
                                            <Button type='submit' className='btn-main' disabled={isSubmitting}>
                                                {isSubmitting?"Saving...":id?"Save changes":"Save vehicle"}
                                            </Button>
                                            <Button type='button' className='btn-outline-main px-4' onClick={()=>navigate(backTo)}>Cancel</Button>
                                        </div>
                                    </Form>
                                )}
                            </Formik>
                            )}
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default AddVehicle;