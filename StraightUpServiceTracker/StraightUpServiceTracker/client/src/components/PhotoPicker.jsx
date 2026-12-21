import { useState } from 'react';
import { Field, ErrorMessage, useFormikContext } from 'formik';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import axios from 'axios';

// One picture row: choose a file (left), or paste a URL (right), then press UPLOAD.
// Used by Registration, Profile and Add vehicle. "name" is the Formik field that holds the URL.
const PhotoPicker = ({ name, label, preview = true }) => {
    const { values, setFieldValue } = useFormikContext();
    const [imageSelected, setImageSelected] = useState("");
    const [uploading, setUploading] = useState(false);
    const [msg, setMsg] = useState("");

    const handleUpload = async () => {
        if (!imageSelected) {
            setMsg("Choose a file first");
            return;
        }
        setUploading(true);
        setMsg("");
        try {
            const formData = new FormData();
            formData.append("file", imageSelected);
            formData.append("upload_preset", "skarahiman");
            const res = await axios.post("https://api.cloudinary.com/v1_1/dh7gjsjrs/image/upload", formData);
            setFieldValue(name, res.data.secure_url);
            setMsg("Uploaded");
        }
        catch (error) {
            console.log(error);
            setMsg("Unable to upload");
        }
        setUploading(false);
    }

    return (
        <FormGroup>
            <Label for={name}>{label}</Label>
            <Row className='g-2'>
                <Col sm='5'>
                    <input type="file" accept="image/*" aria-label="Choose a file" className='form-control'
                        onChange={(e) => setImageSelected(e.target.files[0])} />
                </Col>
                <Col sm='7'>
                    <Field id={name} name={name} placeholder="Paste a picture URL (https://...)" className="form-control" />
                </Col>
            </Row>
            <div className='d-flex align-items-center gap-2 mt-2'>
                <Button type='button' className='btn-outline-main' disabled={uploading} onClick={handleUpload}>
                    {uploading ? "Uploading..." : "UPLOAD"}
                </Button>
                {preview && values[name] && (
                    <img key={values[name]} src={values[name]} alt="Preview" width="40" height="40"
                        style={{ borderRadius: '50%', objectFit: 'cover' }}
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                )}
                {msg && <span className='switch-text'>{msg}</span>}
            </div>
            <ErrorMessage name={name} component="p" className='field-error' />
        </FormGroup>
    );
};

export default PhotoPicker;