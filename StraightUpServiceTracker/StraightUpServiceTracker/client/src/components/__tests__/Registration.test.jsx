import { describe,it,expect } from "vitest";
import { render,screen } from "@testing-library/react";
import Registration from "../Registration";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

const store=configureStore({
    reducer:{
        user:(state={
            isLoading:false,
            isError:false,
            isSucess:false,
            user:{},
            message:""
        })=>state
    }
});

describe("Registration Data",()=>{
    const renderRegistration=()=>{
        render(
            <Provider store={store}>
                <BrowserRouter>
                    <Registration/>
                </BrowserRouter>
            </Provider>
        )
    }
    it("Name Format",async()=>{
        renderRegistration();
        const user=userEvent.setup();
        const nameInput=screen.getByLabelText("Name");
        //At least 3 characters, same as RegistrationValidation
        const nameRegex=/^.{3,}$/;
        //Valid Input
        await user.type(nameInput,"Sara");
        //Invalid Input
        //await user.type(nameInput,"Al");
        expect(nameRegex.test(nameInput.value)).toBe(true);
    })
    it("Email Format",async()=>{
        renderRegistration();
        const user=userEvent.setup();
        const emailInput=screen.getByLabelText("Email");
        const emailRegEx=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        //Valid Input
        await user.type(emailInput,"abc.123@gmail.com");
        //Invalid Input
        //await user.type(emailInput,"abc.123gmail.com");
        expect(emailRegEx.test(emailInput.value)).toBe(true);
    })
    it("Passwords Match",async()=>{
        renderRegistration();
        const user=userEvent.setup();
        const pwdInput=screen.getByLabelText("Password");
        const confirmInput=screen.getByLabelText("Confirm Password");
        await user.type(pwdInput,"Abc@123");
        //Valid Input
        await user.type(confirmInput,"Abc@123");
        //Invalid Input
        //await user.type(confirmInput,"Abc@124");
        expect(confirmInput.value).toBe(pwdInput.value);
    })
})
