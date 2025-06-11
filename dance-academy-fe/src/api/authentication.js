import axios from "axios";
import TokenService from "./token.jsx";
import config from "../../config.json";

const AuthenticationService = {
    login: (email, password) => axios.post(`${config.baseUrl}/authentication/login`, { email, password })
        .then(response => response.data.accessToken)
        .then(accessToken => TokenService.setAccessToken(accessToken)),
   register: (firstName, lastName, email, password, membershipId) =>
  axios
    .post(`${config.baseUrl}/authentication/signup`, {
      firstName,
      lastName,
      email,
      password,
      membershipId
    })
    .then((response) => response.data.accessToken)
    .then((accessToken) => TokenService.setAccessToken(accessToken))

}

export default AuthenticationService;