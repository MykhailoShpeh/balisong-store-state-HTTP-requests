import React, { Component } from "react";
import { ModalRegistrationIdentification } from '@/components/ModalRegistrationIdentification/ModalRegistrationIdentification.jsx';
import { FormChoiceRegOrInd } from '@/components/FormChoiceRegOrInd/FormChoiceRegOrInd.jsx';
import { FormRegistration } from '@/components/FormRegistration/FormRegistration.jsx';
import { FormIdentification } from '@/components/FormIdentification/FormIdentification.jsx';
import { UserLogInOrReg } from '@/components/UserLogInOrReg/UserLogInOrReg.jsx'
import { Section } from "@/components/Section/Section.jsx";
import { BalisongList } from '@/components/BalisongList/BalisongList.jsx';
import balisongs from '@/json/balisongs.json';
import { Filter } from '@/components/Filter/Filter.jsx';
import { Select } from '@/components/Select/Select.jsx';
import { updateSelectedModels } from '@/utils/updatesSelectedModels.js';
import { Sorter } from '@/components/Sorter/Sorter.jsx';
import { PriceFilter } from '@/components/PriceFilter/PriceFilter.jsx'
import { Footer } from '@/components/Footer/Footer.jsx';
import { ListSorter } from '@/components/ListSorter/ListSorter.jsx'
import debounce from "lodash.debounce";

import axios from "axios";



import css from './App.module.css';

import {
  fetchBaliosngs,
  fetchUsers,
  updateUserSelectedModels
} from '@/services'

// //! Сортування, в якому моделі, яких немає в наявності знаходяться в кінці списку
const arrayYes = balisongs.filter(item => item.photos);
const arrayNo = balisongs.filter(item => !item.photos);

balisongs.length = 0;
balisongs.push(...arrayYes, ...arrayNo)

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export class App extends Component {

  state = {
    balisongsArray: [], //
    title: 'Колекція балісонгів', //
    activeButton: "allButton", //
    selectedKnifesIndxs: [], //! масив індексів обраних ножів
    selectedKnifesObjects: (JSON.parse(localStorage.getItem("selectedKnifesIndxs")) || []).flatMap((item) => balisongs.filter((el) => item === el.id)), //! //! масив обраних моделей
    isCartButton: false, //
    selectedKnifesObjectsAfterFiltration: (JSON.parse(localStorage.getItem("selectedKnifesIndxs")) || []).flatMap((item) => balisongs.filter((el) => item === el.id)),
    balisongsArrayAfterFiltration: [], //
    searchInputValue: "", //! значення пошукового інпуту
    radioButtonValue: "name", //! значення параметра для пошуку/фільтрації радіо-кнопки
    inputSearchPlaceholder: "Введіть назву ножа", //! значення placeholder для inputSearch
    balisongsmanufactor: balisongs, //
    onlyInputSearchValue: [], //! значення пошукового інпута
    showModal: true, //
    modalType: "", //
    users: [],
    activeUser: null, //! 🗣 активний (авторизований) користувач
    activeUserId: (JSON.parse(localStorage.getItem("activeUserId")) || null), //! #️⃣🗣 індекс Активного (авторизованого) користувача 
    theme: JSON.parse(localStorage.getItem("theme")) || "light", //* значення теми сайту
    loader: false,
    reset: false,
    balisongsForReset: [],
  }

  //? функція для завантаження ножів та користувачів
  getBalisongs = async () => {
    this.setState({
      loader: true,
    })
    try {
      const [balisongs, users] = await Promise.all([
        fetchBaliosngs(),
        fetchUsers(),
      ]);

      balisongs.sort((firstModel, secondModel) => firstModel.nameOfKnife.localeCompare(secondModel.nameOfKnife));

      const arrayYes = balisongs.filter(item => item.photos);

      const arrayNo = balisongs.filter(item => !item.photos);

      balisongs.length = 0;

      balisongs.push(...arrayYes, ...arrayNo)

      const balisongsForReset = [...balisongs]

      const activeUser = users.find(item => item.id === this.state.activeUserId)

      console.log("balisongs🗡️:", balisongs);
      console.log("balisongsForReset🗡️:", balisongsForReset);

      await delay(1000); //? затримка завантаження

      this.setState({
        balisongsArray: balisongs,
        balisongsArrayAfterFiltration: balisongs,
        loader: false,
        balisongsForReset,
      })

      if (activeUser) {
        this.setState({
          selectedKnifesIndxs: activeUser.selectedKnifesIndxs,
          activeUser,
        })
      } else {
        this.setState({
          selectedKnifesIndxs: [],
        })
      }


    } catch (error) {
      console.error(error);

      this.setState({
        loader: false,
      })
    }
  };

  //!  метод, який відбувається зразу після монтування
  componentDidMount() {
    this.getBalisongs()

    const theme = localStorage.getItem("theme");

    if (!theme) {
      localStorage.setItem("theme", JSON.stringify("light"));

    }
  };

  updateUserInDatabase = async () => {
    const { activeUser, selectedKnifesIndxs } = this.state;
    try {
      await updateUserSelectedModels(activeUser?.id, selectedKnifesIndxs);
      console.log("✅ selectedKnifesIndxs успішно оновлено:", selectedKnifesIndxs);
    } catch (error) {
      console.error("❌ Помилка оновлення користувача:", error);
    };
  };

  //! 3.localStorage - Оновлення(синхронізація) localStorage при кожній зміні selectedKnifesIndxs
  componentDidUpdate(prevProps, prevState) {
    if (this.state.activeUser && (prevState.selectedKnifesIndxs !== this.state.selectedKnifesIndxs)) {
      localStorage.setItem(
        "selectedKnifesIndxs",
        JSON.stringify(this.state.selectedKnifesIndxs)
      );

      this.setState({
        selectedKnifesObjects: (JSON.parse(localStorage.getItem("selectedKnifesIndxs")) || []).flatMap((item) => balisongs.filter((el) => item === el.id)), //! //! масив обраних моделей
      })

    }

    if (
      prevState.activeUser === this.state.activeUser
      &&
      prevState.selectedKnifesIndxs !== this.state.selectedKnifesIndxs
      &&
      (prevState.selectedKnifesIndxs.length || this.state.selectedKnifesIndxs.length)
    ) {

      console.log("‼️ Змінився масив індексів обраних моделей")

      console.log("❓ prevState.selectedKnifesIndxs:", prevState.selectedKnifesIndxs);
      console.log("❓ this.state.selectedKnifesIndxs:", this.state.selectedKnifesIndxs);

      console.log("❓ prevState.activeUser:", prevState.activeUser);
      console.log("❓ this.state.activeUser:", this.state.activeUser);

      this.updateUserInDatabase();
    }
  };

  allFiltration = () => {
    console.log("All")

    this.setState({
      balisongsArray: balisongs,
      title: 'Колекція балісонгів',
      activeButton: "allButton",
      isCartButton: false,
      balisongsArrayAfterFiltration: balisongs,
      searchInputValue: ""
    });

  };

  safeBladeFiltration = () => {
    console.log("Safe blade")
    const safeBladeArray = balisongs.filter(item => item.typeOfKnife === "trainer")
    console.log("safeBladeArray: ", safeBladeArray);
    this.setState({
      balisongsArray: safeBladeArray,
      title: 'Колекція trainer балісонгів',
      activeButton: "safeBladeButton",
      isCartButton: false,
      balisongsArrayAfterFiltration: safeBladeArray,
      searchInputValue: ""
    });
  };

  liveBladeFiltration = () => {
    console.log("Live blade")
    const liveBladeArray = balisongs.filter(item => item.typeOfKnife === "live blade")
    console.log("liveBladeArray: ", liveBladeArray);
    this.setState({
      balisongsArray: liveBladeArray,
      title: 'Колекція live blade балісонгів',
      activeButton: "liveBladeButton",
      isCartButton: false,
      balisongsArrayAfterFiltration: liveBladeArray,
      searchInputValue: ""
    });
  };

  cartFiltration = () => {
    console.log("Live blade")
    // const cartArray = balisongs.filter(item => item.typeOfKnife === "live blade")
    // console.log("cartArray: ", cartArray);
    this.setState({
      balisongsArray: this.state.selectedKnifesObjects,
      title: 'Кошик',
      activeButton: "cartButton",
      isCartButton: true,
      balisongsArrayAfterFiltration: this.state.selectedKnifesObjects,
      searchInputValue: ""
    });
  };

  ActiveButton = (id) => {
    console.log("id: ", id)

    // this.setState({
    //   activeButtonIndex: id,
    // })

    if (this.state.selectedKnifesIndxs.includes(id)) {
      console.log("Такий індекс вже є,тоді ВИДАЛЯЄМО його!❌");

      //! не = this.state.selectedKnifesIndxs, а = [...this.state.selectedKnifesIndxs], бо при 1 варіанті ми даємо посилання замість копії, це зламає роботу state
      const idArray = [...this.state.selectedKnifesIndxs]

      //! index - 1 замість newselectedKnifesIndxs.indexOf(index) не працює!
      idArray.splice(idArray.indexOf(id), 1);
      this.setState({
        selectedKnifesIndxs: idArray

      })
    }
    else {
      console.log("Такого індекса ще немає,тоді ДОДАЄМО його!✅");

      this.setState({
        // activeButtonIndex: index,
        selectedKnifesIndxs: [...this.state.selectedKnifesIndxs, id].sort((a, b) => a - b)
      });
    }

    this.selectedKnifesObjects()

  }

  //! Формуємо(оновлюємо) масив обраних моделей [selectedModels]

  selectedKnifesObjects = () => {
    console.log("Функція selectedKnifesObjects")

    this.setState(
      prevState =>
      ({
        selectedKnifesObjects: prevState.selectedKnifesIndxs.flatMap((item) => balisongs.filter((el) => item === el.id)),
        selectedKnifesObjectsAfterFiltration: prevState.selectedKnifesIndxs.flatMap((item) => balisongs.filter((el) => item === el.id))
      }))
  }


  performSearch = textInput => {
    let onlyInputSearchValue;

    switch (this.state.radioButtonValue) {
      case "name":
        //! за іменем
        this.state.isCartButton
          ? onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration.filter(item => item.nameOfKnife.toLowerCase().startsWith(textInput.trim().toLowerCase()))
          : onlyInputSearchValue = this.state.balisongsArrayAfterFiltration.filter(item => item.nameOfKnife.toLowerCase().startsWith(textInput.trim().toLowerCase()));
        break;

      case "price":
        //! за ціною
        this.state.isCartButton
          ? textInput === ""
            ? onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration
            : onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration.filter(item => item.price <= Number(textInput))
          : textInput === ""
            ? onlyInputSearchValue = this.state.balisongsArrayAfterFiltration
            : onlyInputSearchValue = this.state.balisongsArrayAfterFiltration.filter(item => item.price <= Number(textInput));
        break;


      // case "typeOfBlade":
      //   //    //! за типом леза
      //   this.state.isCartButton
      //     ? onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration.filter(item => item.typeOfKnife.toLowerCase().startsWith(textInput.trim().toLowerCase()))
      //     : onlyInputSearchValue = this.state.balisongsArrayAfterFiltration.filter(item => item.typeOfKnife.toLowerCase().startsWith(textInput.trim().toLowerCase()));
      //   break;

      case "weight":
        //! за вагою
        this.state.isCartButton
          ? textInput === ""
            ? onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration
            : onlyInputSearchValue = this.state.selectedKnifesObjectsAfterFiltration.filter(item => item.weight <= Number(textInput))
          : textInput === ""
            ? onlyInputSearchValue = this.state.balisongsArrayAfterFiltration
            : onlyInputSearchValue = this.state.balisongsArrayAfterFiltration.filter(item => item.weight <= Number(textInput));
        break;

      default:
        console.log("Invalid");
    }

    this.state.isCartButton
      ? this.setState({
        selectedKnifesObjects: onlyInputSearchValue,
      })
      : this.setState({
        balisongsArray: onlyInputSearchValue,
      })
  }

  debouncedSearch = debounce((text) => {
    console.log("⏰debounce_text", text);
    this.performSearch(text);
  }, 500);

  //! Функція для опрацювання результату пошуку
  handleChangeInputSearchValue = event => {
    console.log("event: ", event)
    const inputData = event.target.value;

    this.state.isCartButton
      ? this.setState({
        searchInputValue: event.target.value
      })
      : this.setState({
        searchInputValue: event.target.value
      })

    this.debouncedSearch(inputData);
    console.log("inputData: ", inputData)
  }

  componentWillUnmount() {
    this.debouncedSearch.cancel();
  };

  //! Функція для радіокнопок фільтрів, реагування на їхній натиск
  handleChangeRadioButtonValue = event => {
    console.log("Подія радіо кнопки");
    const target = event.target.value;
    // console.log("target: ", target);
    let placeHolder = "";

    switch (target) {
      case "name":
        placeHolder = "Введіть назву ножа"
        break;

      case "price":
        placeHolder = "Введіть вартість ножа"
        break;

      case "weight":
        placeHolder = "Введіть вагу ножа"
        break;

      default:
        console.log("Invalid");
    }

    let array = [];

    this.setState({
      radioButtonValue: target,
      inputSearchPlaceholder: placeHolder,
      searchInputValue: "",
      balisongsArray: this.state.balisongsArrayAfterFiltration,
      selectedKnifesObjects: this.state.selectedKnifesObjectsAfterFiltration
    })

  }

  getmanufactor = manufactor => {
    console.log("Сюди приходить масив manufactor:", manufactor);
    //todo  при виборі масштабу потрібно аналізувати стан фільтрів та згідно з обраного фільтру брати необхідний масив для подальшої роботи

    let result = [];
    result = manufactor;

    this.setState({
      balisongsmanufactor: manufactor,
      balisongsArray: result,
      balisongsArrayAfterFiltration: result,
      searchInputValue: ""
    })
  }

  toggleModal = (event) => {
    console.log("🌀toggleModal", event);
    // console.log("🌀toggleModal", event.currentTarget.textContent);

    const modalType = event ? event.currentTarget.textContent : undefined

    console.log("modalType: ", modalType)

    // this.setState({
    //   modalType
    // })

    //! якщо modalType = Registration або Login, то нам потрібно:
    //!  1. Залишити модалку відкритою
    //! 2. this.state.modalType = modalType
    //! якщо modalType != Registration або Login, то нам потрібно:
    //! 1. Закрити модалу 
    //! 2. this.state.modalType = ""

    modalType === "Registration" || modalType === "Login"
      ? this.setState({
        showModal: true,
        modalType
      })
      : this.setState(({ showModal }) => ({
        showModal: !showModal,
        modalType: ""
      }))

  }

  handleSubmit = async (user) => {

    try {
      //? Додаємо нового користувача на json-server
      await axios.post("http://localhost:3001/users", user);
      //? Отримуємо оновлений список користувачів з json-server
      const response = await axios.get("http://localhost:3001/users")
      console.log("✅ response.data: ", response.data)

      //? Оновлюємо список користувачів users в State
      this.setState({
        users: response.data,
      });
    } catch (error) {
      console.log('❌ Помилка запита users "http://localhost:3000/users":', error);
    };

    this.setState(prevState => ({
      // users: [...prevState.users, user],

      modalType: 'Login',
    }))
  }

  handleLogIn = (userEmail, users) => {
    // const users = JSON.parse(localStorage.getItem('users'));
    console.log("🧑‍⚕️userEmail: ", userEmail)
    console.log("users: ", users)
    const activeUser = users.find(item => item.userEmail === userEmail)
    console.log("❗️🗣 Активний (авторизований) користувач__accountLogin:", activeUser); //!

    localStorage.setItem(
      "activeUserId",
      JSON.stringify(activeUser.id),
    );

    // activeUser.isActive = true

    const activeUserId = activeUser.id

    const selectedKnifesIndxs = activeUser.selectedKnifesIndxs

    console.log("selectedKnifesIndxs: ", selectedKnifesIndxs)

    // localStorage.setItem(
    //   "users",
    //   JSON.stringify(users),
    // );

    // localStorage.setItem(
    //   "selectedKnifesIndxs",
    //   JSON.stringify(selectedKnifesIndxs)

    // )

    console.log("users after: ", users)
    //todo var.1
    // this.setState({
    //   showModal: false
    // })

    //todo var.2
    this.setState(({ showModal }) => ({
      showModal: !showModal,
      users,
      activeUser,
      activeUserId,
      selectedKnifesIndxs: selectedKnifesIndxs,
      selectedModels: (JSON.parse(localStorage.getItem("selectedKnifesIndxs")) || []).flatMap((item) => balisongs.filter((el) => item === el.id))
    }))
  }

  handleSignOut = async () => {
    this.setState({
      showModal: true,
      modalType: "",
      activeUser: null,
      activeUserId: null,
      selectedKnifesIndxs: [],
      selectedKnifesObjects: [],
      balisongsArray: this.state.balisongsForReset,
      //! очистити всі фільтри та привести застосунок до початкового стану

      title: 'Колекція балісонгів',
      activeButton: "allButton",
      isCartButton: false,
      searchInputValue: "",
      radioButtonValue: "name",
      inputSearchPlaceholder: "Введіть назву ножа",
      onlyInputSearchValue: [],
      reset: true
    })

    localStorage.removeItem("activeUserId")
    localStorage.removeItem("selectedKnifesIndxs")
  }

  handleChangeSortSelect = knifes => {
    let result = [];
    result = knifes;

    this.setState({
      balisongsArray: result,
      balisongsArrayAfterFiltration: result,
      searchInputValue: ""
    })
  }

  setFilteredProducts = filtered => {
    console.log("відфільтровані ножі ‼️")
    this.setState({
      balisongsArray: filtered,
      balisongsArrayAfterFiltration: filtered
    })
  }

  //! функція для зміни теми
  toggleTheme = () => {
    console.log("Тема змінилася 🌚");

    this.setState(
      prevState => ({
        theme: prevState.theme === "light" ? "dark" : "light",
      }),
      () => {
        localStorage.setItem("theme", JSON.stringify(this.state.theme));
      }
    );
  };

  render() {

    const {
      balisongsArray,
      activeButton,
      selectedKnifesIndxs,
      selectedKnifesObjects,
      isCartButton,
      selectedKnifesObjectsAfterFiltration,
      balisongsArrayAfterFiltration,
      searchInputValue,
      radioButtonValue,
      inputSearchPlaceholder,
      onlyInputSearchValue,
      showModal,
      modalType,
      activeUser,
      theme,
      loader,
      reset
    } = this.state; //! деструктуризація, замість this.state.expample пишемо examp;e

    //! Рахуємо загальну кількість моделей <totalModels> виходячи з наявності фактичної ціни
    const totalModelsArray = isCartButton
      ? selectedKnifesObjects
        .flatMap(item => Object.values(item.model)
          .filter(value => value > 0))
      : balisongsArray
        .flatMap(item => Object.values(item.model)
          .filter(value => value > 0));

    const totalModels = totalModelsArray.length

    const totalTypes = isCartButton ? selectedKnifesObjects.length : balisongsArray.length;

    // console.log("------------------------------------------------------------");
    // console.log("balisongsArray: ", balisongsArray);
    // console.log("selectedKnifesIndxs: ", selectedKnifesIndxs);
    // console.log('selectedKnifesObjects: ', selectedKnifesObjects);
    // console.log("Кількість типів ЛА:", totalTypes);
    // console.log("загальну кількість моделей <totalModels>", totalModels);
    // console.log("searchInputValue: ", searchInputValue);
    // console.log("radioButtonValue: ", radioButtonValue);
    // console.log("inputSearchPlaceholder: ", inputSearchPlaceholder);
    // console.log("selectedKnifesObjectsAfterFiltration: ", selectedKnifesObjectsAfterFiltration);
    // console.log("balisongsArrayAfterFiltration: ", balisongsArrayAfterFiltration);
    // console.log("onlyInputSearchValue: ", onlyInputSearchValue);
    // // console.log("📕Number з пустим рядком: ", Number(''));
    // console.log("activeUser: ", activeUser);

    // console.log("------------------------------------------------------------");

    return (
      <>
        <div data-theme={theme}>
          {
            showModal &&
            <ModalRegistrationIdentification
              onClose={this.toggleModal}
            >
              {!modalType &&
                <FormChoiceRegOrInd onClose={this.toggleModal} />
              }

              {modalType == "Registration" &&
                <FormRegistration
                  onSubmit={this.handleSubmit}
                  onClose={this.toggleModal} />
              }

              {modalType == "Login" &&
                <FormIdentification onClose={this.toggleModal} onAccountLogin={this.handleLogIn} />
              }
            </ModalRegistrationIdentification>
          }
          <Filter
            onAll={this.allFiltration}
            onSafeBlade={this.safeBladeFiltration}
            onLiveBlade={this.liveBladeFiltration}
            onCart={this.cartFiltration}
            selectedLength={selectedKnifesIndxs.length}
            activeButton={activeButton}
            theme={theme}
            onToggleTheme={this.toggleTheme}
          >
            <UserLogInOrReg
              onClose={this.toggleModal}
              activeUser={activeUser}
              onSignOut={this.handleSignOut}
            />
          </Filter>

          <Section
            title={this.state.title}
            selectedKnifesObjects={selectedKnifesObjects}
            isCartButton={isCartButton}
            totalTypes={totalTypes}
            totalModels={totalModels}
            searchInputValue={searchInputValue}
            select={<Select onGetmanufactor={this.getmanufactor} reset={reset} />}
            sorter={
              <Sorter
                onHandleChangeInputSearchValue={this.handleChangeInputSearchValue}
                searchInputValue={searchInputValue}
                onHandleChangeRadioButtonValue={this.handleChangeRadioButtonValue}
                radioButtonValue={radioButtonValue} //! значення параметра для пошуку/фільтрації радіо-кнопки
                inputSearchPlaceholder={inputSearchPlaceholder}
              />
            }
            priceFilter={<PriceFilter
              balisongs={balisongsArrayAfterFiltration}
              onFilteredProducts={this.setFilteredProducts}
            />}
          >
            <BalisongList
              items={isCartButton ? selectedKnifesObjects : balisongsArray}
              onActive={this.ActiveButton}
              selectedKnifesIndxs={selectedKnifesIndxs}
              totalTypes={totalTypes}
              activeUser={activeUser}
              loader={loader}
            >
              <ListSorter handleSort={this.handleChangeSortSelect} reset={reset} />
            </BalisongList>
          </Section>
          <Footer />
        </div>
      </>
    )
  }
}