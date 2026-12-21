import * as yup from 'yup';

export const ProfileValidation = yup.object().shape({
    uname: yup.string().required("name is required..").min(3, "name must be at least 3 chars"),
    //password is optional here, leave it empty to keep the old one
    password: yup.string().min(6, "password must be atleast 6 characters").max(25, "password must be less than 25 chars"),
    cpassword: yup.string().oneOf([yup.ref("password"), undefined], "passwords must match")
        .when("password", ([password], schema) => password ? schema.required("confirm password..") : schema),
        profile: yup.string().trim().url("Enter a valid link (https://)..."),
});