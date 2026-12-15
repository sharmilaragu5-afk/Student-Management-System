import axios from "axios";

const API = axios.create({
    baseURL: "https://student-management-api-65ty.onrender.com/api"
});

export default API;