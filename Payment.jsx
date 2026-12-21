import { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import {
    Button,
    Col,
    Container,
    FormGroup,
    Label,
    Row,
    Alert
} from 'reactstrap';

import { PaymentValidation } from '../validations/PaymentValidation';
import Header from './Header';

const Payment = () => {
    const [success, setSuccess] = useState(false);

    const handlePayment = (values, { resetForm }) => {
        // Client-side validation only
        // No server request or actual payment processing

        setSuccess(true);
        resetForm();
    };

    return (
        <div className='registration-page'>
            <Header />

            <Container>
                <div className='brand-block'>
                    <h1 className='brand-title'>
                        Straight Up Service Tracker
                    </h1>

                    <p className='brand-tagline'>
                        Secure and Easy Payment
                    </p>
                </div>

                <Row className='justify-content-center'>
                    <Col xs='12' sm='10' md='6' lg='4'>
                        <div className='registration-box'>

                            <h2 className='form-title'>
                                Payment Details
                            </h2>

                            {success && (
                                <Alert color='success'>
                                    Payment form submitted successfully!
                                    No actual payment was processed.
                                </Alert>
                            )}

                            <Formik
                                initialValues={{
                                    cardName: '',
                                    cardNumber: '',
                                    expiryDate: '',
                                    cvv: '',
                                    amount: ''
                                }}
                                validationSchema={PaymentValidation}
                                onSubmit={handlePayment}
                            >
                                {({ isSubmitting }) => (
                                    <Form>

                                        <FormGroup>
                                            <Label for='cardName'>
                                                Cardholder Name
                                            </Label>

                                            <Field
                                                id='cardName'
                                                name='cardName'
                                                type='text'
                                                placeholder='Name on card'
                                                className='form-control'
                                            />

                                            <ErrorMessage
                                                name='cardName'
                                                component='p'
                                                className='field-error'
                                            />
                                        </FormGroup>

                                        <FormGroup>
                                            <Label for='cardNumber'>
                                                Card Number
                                            </Label>

                                            <Field
                                                id='cardNumber'
                                                name='cardNumber'
                                                type='text'
                                                inputMode='numeric'
                                                autoComplete='cc-number'
                                                placeholder='1234 5678 9012 3456'
                                                className='form-control'
                                            />

                                            <ErrorMessage
                                                name='cardNumber'
                                                component='p'
                                                className='field-error'
                                            />
                                        </FormGroup>

                                        <Row>
                                            <Col xs='7'>
                                                <FormGroup>
                                                    <Label for='expiryDate'>
                                                        Expiry Date
                                                    </Label>

                                                    <Field
                                                        id='expiryDate'
                                                        name='expiryDate'
                                                        type='text'
                                                        placeholder='MM/YY'
                                                        autoComplete='cc-exp'
                                                        className='form-control'
                                                    />

                                                    <ErrorMessage
                                                        name='expiryDate'
                                                        component='p'
                                                        className='field-error'
                                                    />
                                                </FormGroup>
                                            </Col>

                                            <Col xs='5'>
                                                <FormGroup>
                                                    <Label for='cvv'>
                                                        CVV
                                                    </Label>

                                                    <Field
                                                        id='cvv'
                                                        name='cvv'
                                                        type='password'
                                                        inputMode='numeric'
                                                        autoComplete='cc-csc'
                                                        placeholder='123'
                                                        className='form-control'
                                                    />

                                                    <ErrorMessage
                                                        name='cvv'
                                                        component='p'
                                                        className='field-error'
                                                    />
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        <FormGroup>
                                            <Label for='amount'>
                                                Amount (OMR)
                                            </Label>

                                            <Field
                                                id='amount'
                                                name='amount'
                                                type='number'
                                                min='0.001'
                                                step='0.001'
                                                placeholder='Enter amount'
                                                className='form-control'
                                            />

                                            <ErrorMessage
                                                name='amount'
                                                component='p'
                                                className='field-error'
                                            />
                                        </FormGroup>

                                        <Button
                                            type='submit'
                                            className='btn-main w-100'
                                            disabled={isSubmitting}
                                        >
                                            Submit Payment
                                        </Button>

                                    </Form>
                                )}
                            </Formik>

                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Payment;