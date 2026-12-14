import React, { Component } from "react";

import { fetchUsers, loadData } from '@/services'

import css from './FormRegistration.module.css'

const INITIAL_STATE = {
    userName: "",
    userEmail: "",
    userPassword: "",
    userExperience: "discipline",
    userAge: "",
    userLicence: false
};


export class FormRegistration extends Component {

    state = {
        ...INITIAL_STATE
    }

    //! Скидання state в початкове значення INITIAL_STATE
    reset = () => {
        this.setState({ ...INITIAL_STATE });
    };

    handleSubmit = async event => {
        event.preventDefault();
        console.log("Підтвердження форми");
        const { loginInputValue, passwordInputValue, userName, userEmail, userPassword, userExperience, userAge, isActive = false, selectedKnifesIndxs = [], theme = "light" } = this.state;
        console.log(`Login: ${loginInputValue}, Password: ${passwordInputValue}`);
        // this.props.onSubmit({ ...this.state });

        //todo отримати масив коритсувачів з localStorage, звірити заповнену інформацію з наявними користувачами,
        //todo якщо користувач з такою е. адресою існує, потрібно відмінити створення нового корисутвача

        const users = await loadData(fetchUsers) //? отримання нових користувачів 
        console.log("users: ", users)

        //! змінна з boolean значеннм для умови
        const isEmailNotUnique = users.some(user => user.userEmail === userEmail)
        console.log("📩Такий Email є в db?:", isEmailNotUnique);
        if (isEmailNotUnique) {
            alert(`Користувач з таким E-mail: ${userEmail} вже існує`);
            console.log(`Користувач з таким E-mail: ${userEmail} вже існує`);
            return
        }

        this.props.onSubmit({
            userName,
            userEmail,
            userPassword,
            userExperience,
            userAge,
            isActive,
            selectedKnifesIndxs,
            theme
        });
        //! очищуємо поля всіх інпутів
        this.reset()
        // this.props.onClose()
    }

    handleChange = event => {
        // console.log("event.currentTarget:", event.currentTarget);
        // console.log("event.currentTarget.name:", event.currentTarget.name);
        // console.log("event.currentTarget.value:", event.currentTarget.value);

        //! Деструктуризуємо:
        const { name, value } = event.currentTarget;

        console.log("Значення name:", name);
        console.log("Значення value:", value);

        // //! Зберігаємо значення інпутів в state
        this.setState({
            //! Використовуємо властивості об'єкта, що обчислюються
            [name]: value,
        });

    };

    handleChangeCheckbox = event => {
        console.log("event.currentTarget.checked:", event.currentTarget.checked);
        //! Деструктуризуємо:
        const { checked } = event.currentTarget;

        this.setState({ userLicence: checked });

    }

    render() {

        const {
            userName,
            userEmail,
            userPassword,
            userExperience,
            userAge,
            userLicence,
        } = this.state

        const {
            onClose
        } = this.props

        console.log("------------STATE FormRegistration------------");
        console.log("userName: ", userName);
        console.log("userEmail: ", userEmail);
        console.log("userPassword: ", userPassword);
        console.log("userExperience: ", userExperience);
        console.log("userAge: ", userAge);
        console.log("userLicence: ", userLicence);
        console.log("onClose: ", onClose);
        console.log("------------------------------------------------------------");


        return (
            <>

                <form
                    className={css.formRegistration}
                    onSubmit={this.handleSubmit}
                >
                    <h2 className={css.titleFormRegistration}>Створіть аккаунт</h2>

                    <label className={css.labelFormRegistration}>
                        Ім'я:
                        <input
                            className={css.inputFormRegistration}
                            type="text"
                            name="userName"
                            value={userName}
                            onChange={this.handleChange}
                            required
                        />
                    </label>

                    <label className={css.labelFormRegistration}>
                        E-mail:
                        <input
                            className={css.inputFormRegistration}
                            type="email"
                            name="userEmail"
                            value={userEmail}
                            onChange={this.handleChange}
                            required
                        />
                    </label>


                    <label className={css.labelFormRegistration}>
                        Пароль:
                        <input
                            className={css.inputFormRegistration}
                            type="password"
                            name="userPassword"
                            value={userPassword}
                            onChange={this.handleChange}
                            required
                        />
                    </label>


                    <h3>Ваш досвід:</h3>
                    <div className={css.radioGroupFormRegistration}>
                        <label>
                            Учень
                            <input
                                type="radio"
                                name="userExperience"
                                value="disciple"
                                checked={userExperience === "disciple"}
                                onChange={this.handleChange}

                            />
                        </label>

                        <label>
                            Майстер
                            <input
                                type="radio"
                                name="userExperience"
                                value="master"
                                checked={userExperience === "master"}
                                onChange={this.handleChange}

                            />
                        </label>

                        <label>
                            Гуру
                            <input
                                type="radio"
                                name="userExperience"
                                value="guru"
                                checked={userExperience === "guru"}
                                onChange={this.handleChange}
                            />
                        </label>
                    </div>
                    <h3>Ваш вік:</h3>
                    <label>
                        {/* Ваш вік */}
                        <select
                            name="userAge"
                            value={userAge}
                            onChange={this.handleChange}
                        >
                            <option value="" disabled>...</option>
                            <option value="18-25">18-25</option>
                            <option value="26-35">26-35</option>
                            <option value="36+">36+</option>
                        </select>
                    </label>

                    {/*//! Згоден з умовами */}
                    <label>
                        Згоден з умовами
                        <input
                            type="checkbox"
                            name="userLicence"
                            checked={userLicence}
                            onChange={this.handleChangeCheckbox}
                        />
                    </label>

                    <div className={css.buttonBoxFormRegistration}>
                        <button
                            className={`${css.buttonFormRegistration} ${css.registrationButton}`}
                            type="submit"
                            disabled={!userLicence} //! блокування кнопки чекбоксом
                        >
                            Submit
                        </button>
                        <button
                            className={`${css.buttonFormRegistration} ${css.cancelButton}`}
                            type="button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </>
        )
    }
}