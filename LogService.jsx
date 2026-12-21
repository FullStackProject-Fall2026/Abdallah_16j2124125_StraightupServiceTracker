import {Button, Col, Container, Row, Alert} from 'reactstrap';
import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import Header from './Header';
import useGarageData from '../hooks/useGarageData';
import { addService, updateService } from '../features/ServiceSlice';
import { ServiceValidation } from '../validations/ServiceValidation';
import Payment from './Payment';
const DONE_AT=["Workshop","Dealer","Self"];

const toInputDate=(d)=>{
    const x=new Date(d);
    x.setMinutes(x.getMinutes()-x.getTimezoneOffset());
    return x.toISOString().slice(0,10);
}

// Suggest the next service date from the service type's interval in months
const suggestNextDate=(serviceTypes,typeName,date)=>{
    const type=serviceTypes.find((t)=>t.name===typeName);
    if(!type?.intervalMonths || !date) return "";
    const d=new Date(date);
    d.setMonth(d.getMonth()+type.intervalMonths);
    return toInputDate(d);
}

// Used for both logging a new service and editing one (/edit-service/:id)
const LogService=()=>{
    const {id}=useParams();
    const {email,vehicles,services,serviceTypes,vehiclesLoading,servicesLoading}=useGarageData();
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const [searchParams]=useSearchParams();
    const [error,setError]=useState("");

    const preselected=searchParams.get("vehicle");

    const service=id?services.find((s)=>s._id===id):null;

    const initialValues=useMemo(()=>{
        if(service){
            const known=serviceTypes.some((t)=>t.name===service.serviceType);
            const date=service.date.slice(0,10);
            return {
                vehicleId:service.vehicleId,
                serviceType:known?service.serviceType:"Other",
                otherType:known?"":service.serviceType,
                date,
                mileage:String(service.mileage),
                cost:String(service.cost??""),
                doneAt:service.doneAt,
                remind:!!service.remind,
                nextDate:service.nextDate?service.nextDate.slice(0,10):suggestNextDate(serviceTypes,service.serviceType,date),
                notes:service.notes||""
            };
        }
        const vehicle=vehicles.find((v)=>v._id===preselected)||vehicles[0];
        const firstType=serviceTypes[0]?.name||"Other";
        const today=toInputDate(new Date());
        return {
            vehicleId:vehicle?._id||"",
            serviceType:firstType,
            otherType:"",
            date:today,
            mileage:vehicle?String(vehicle.mileage??""):"",
            cost:"",
            doneAt:"Workshop",
            remind:true,
            nextDate:suggestNextDate(serviceTypes,firstType,today),
            notes:""
        };
    // Only rebuild once the vehicles / service types have loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[vehicles.length,serviceTypes.length,preselected,service?._id]);

    // When editing, keep the saved next date if there is no interval to suggest one from
    const nextDateFor=(typeName,date,current)=>
        suggestNextDate(serviceTypes,typeName,date)||(id?current:"");

    const handleSubmit=async(values)=>{
        setError("");
        try{
            const sdata={
                ownerEmail:email,
                vehicleId:values.vehicleId,
                serviceType:values.serviceType==="Other"?values.otherType.trim():values.serviceType,
                date:values.date,
                mileage:Number(values.mileage),
                cost:values.cost===""?0:Number(values.cost),
                doneAt:values.doneAt,
                remind:values.remind,
                nextDate:values.remind?values.nextDate:null,
                notes:values.notes.trim()
            };
            await dispatch(id?updateService({id,...sdata}):addService(sdata)).unwrap();
            navigate(`/vehicle/${values.vehicleId}`);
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
                        <h1 className='page-title mb-4'>{id?"Edit service":"Log a service"}</h1>
                        <div className='card-box form-card'>
                            {error && <Alert color='danger'>{error}</Alert>}
                            {id && !service?(
                                <p className='mb-0'>
                                    {servicesLoading?"Loading service...":"Service not found."} <Link to="/home" className='switch-link'>Back to Garage</Link>
                                </p>
                            ):!vehiclesLoading && vehicles.length===0?(
                                <p className='mb-0'>
                                    You need a vehicle before you can log a service. <Link to="/add-vehicle" className='switch-link'>Add a vehicle</Link>
                                </p>
                            ):(
                            <Formik
                                initialValues={initialValues}
                                enableReinitialize
                                validationSchema={ServiceValidation}
                                onSubmit={handleSubmit}
                            >
                                {({values,setFieldValue,isSubmitting})=>(
                                    <Form noValidate>
                                        <Row className='g-3'>
                                            <Col sm='6'>
                                                <label htmlFor='vehicleId' className='field-label'>Vehicle</label>
                                                <Field as='select' id='vehicleId' name='vehicleId' className='form-select'
                                                    onChange={(e)=>{
                                                        const v=vehicles.find((x)=>x._id===e.target.value);
                                                        setFieldValue("vehicleId",e.target.value);
                                                        if(v && !id) setFieldValue("mileage",String(v.mileage??""));
                                                    }}>
                                                    {vehicles.map((v)=><option key={v._id} value={v._id}>{v.name}</option>)}
                                                </Field>
                                                <ErrorMessage name='vehicleId' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='serviceType' className='field-label'>Service type</label>
                                                <Field as='select' id='serviceType' name='serviceType' className='form-select'
                                                    onChange={(e)=>{
                                                        setFieldValue("serviceType",e.target.value);
                                                        setFieldValue("nextDate",nextDateFor(e.target.value,values.date,values.nextDate));
                                                    }}>
                                                    {serviceTypes.map((t)=><option key={t._id} value={t.name}>{t.name}</option>)}
                                                    <option value="Other">Other</option>
                                                </Field>
                                                <ErrorMessage name='serviceType' component='p' className='field-error'/>
                                            </Col>
                                            {values.serviceType==="Other" && (
                                                <Col sm={{size:6,offset:6}}>
                                                    <label htmlFor='otherType' className='field-label'>Service name</label>
                                                    <Field id='otherType' name='otherType' className='form-control' placeholder='e.g. Brake pads'/>
                                                    <ErrorMessage name='otherType' component='p' className='field-error'/>
                                                </Col>
                                            )}
                                            <Col sm='6'>
                                                <label htmlFor='date' className='field-label'>Service date</label>
                                                <Field id='date' name='date' type='date' className='form-control'
                                                    onChange={(e)=>{
                                                        setFieldValue("date",e.target.value);
                                                        setFieldValue("nextDate",nextDateFor(values.serviceType,e.target.value,values.nextDate));
                                                    }}/>
                                                <ErrorMessage name='date' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='mileage' className='field-label'>Mileage at service (km)</label>
                                                <Field id='mileage' name='mileage' type='number' min='0' className='form-control' placeholder='86400'/>
                                                <ErrorMessage name='mileage' component='p' className='field-error'/>
                                            </Col>
                                            <Col sm='6'>
                                                <label htmlFor='cost' className='field-label'>Cost (OMR)</label>
                                                <Field id='cost' name='cost' type='number' min='0' step='0.001' className='form-control' placeholder='18.500'/>
                                                <ErrorMessage name='cost' component='p' className='field-error'/>
                                            </Col>
                                            <Col xs='12'>
                                                <span className='field-label'>Done at</span>
                                                <div className='radio-row' role='group' aria-label='Done at'>
                                                    {DONE_AT.map((d)=>(
                                                        <label key={d} className='radio-option'>
                                                            <Field type='radio' name='doneAt' value={d} className='form-check-input'/>
                                                            {d}
                                                        </label>
                                                    ))}
                                                </div>
                                            </Col>
                                            <Col xs='12'>
                                                <div className='remind-box'>
                                                    <label className='radio-option fw-semibold'>
                                                        <Field type='checkbox' name='remind' className='form-check-input'/>
                                                        Remind me about the next service
                                                    </label>
                                                    {values.remind && (
                                                        <div className='mt-3 remind-date'>
                                                            <label htmlFor='nextDate' className='field-label'>Next service date</label>
                                                            <Field id='nextDate' name='nextDate' type='date' className='form-control'/>
                                                            <ErrorMessage name='nextDate' component='p' className='field-error'/>
                                                        </div>
                                                    )}
                                                </div>
                                            </Col>
                                            <Col xs='12'>
                                                <label htmlFor='notes' className='field-label'>Notes (optional)</label>
                                                <Field as='textarea' id='notes' name='notes' rows='3' className='form-control'
                                                    placeholder='Parts used, anything to remember'/>
                                                <ErrorMessage name='notes' component='p' className='field-error'/>
                                            </Col>
                                        </Row>
                                        <div className='form-actions'>
    <Button
        type='submit'
        className='btn-main'
        disabled={isSubmitting}
    >
        {isSubmitting ? "Saving..." : id ? "Save changes" : "Save service"}
    </Button>

    <Button
        type='button'
        color='success'
        onClick={() => navigate(`/payment?amount=${values.cost || 0}`)}
    >
        Pay Now
    </Button>

    <Button
        type='button'
        className='btn-outline-main px-4'
        onClick={() => navigate(-1)}
    >
        Cancel
    </Button>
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
export default LogService;
