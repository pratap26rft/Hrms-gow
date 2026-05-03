import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import { API_ORIGIN } from "../../constants/apiOrigin.js";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_ORIGIN}/api/v1/auth`,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    
    // login mutation
    login: builder.mutation({
      query: (loginCredentials) => ({
        url: "/login",
        method: "POST",
        body: loginCredentials,
      }),
    }),
    // forgot mutation
    submitForgotPassword: builder.mutation({
      query: (data) => ({
        url: "/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    // reset mutation
    submitresetPassword: builder.mutation({
      query: (data) => ({
        url: "/resetpassword",
        method: "PUT",
        body: data,
      }),
    }),

    // logout mutation
    logout: builder.mutation({
      query: () => ({
        url: "/logout",
        method: "GET",
      }),
    }),
  }),
});

export const getLoggedInEmployee = async () => {
  try {
    const response = await axios.get(
      `${API_ORIGIN}/api/v1/employee/current-user`,
      {
        withCredentials: true,
      }
    );

    const user = response.data?.loggedInUser;
    if (!user) {
      throw new Error("Unable to load your profile.");
    }
    return user;
  } catch (err) {
    console.error("Error fetching logged in user:", err);
    const msg =
      err.response?.data?.message ||
      (err instanceof Error ? err.message : null) ||
      "Could not load session.";
    throw new Error(msg);
  }
};

export const { useLoginMutation, useLogoutMutation,
  useSubmitForgotPasswordMutation ,
  useSubmitresetPasswordMutation } = userApi;
