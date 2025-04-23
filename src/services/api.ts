import axios from "axios";

const api = axios.create({
  // baseURL: "https://fox-club-api-8e155b9c09b6.herokuapp.com/",
  baseURL: "http://localhost:3001/",

});

export { api };
