import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_ORIGIN } from "../../constants/apiOrigin.js";

export const complaintsApi = createApi({
  reducerPath: "complaintsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_ORIGIN}/api/v1/complaint`,
    credentials: "include",
  }),
  tagTypes : ["Complaint", "Notification"],
  endpoints: (builder) => ({
    // Submitting complaint
    submitComplaint: builder.mutation({
      query: (formData) => ({
        url: "/submit",
        method: "POST",
        body: formData,
      }),
      invalidatesTags : ["Complaint", "Notification"]
    }),

    // 
    allComplaints: builder.query({
      query: () => ({
        url: "/all",
        method: "GET",
      }),
      providesTags : ["Complaint"]
    }),
  }),
});

export const { useSubmitComplaintMutation, useAllComplaintsQuery } =
  complaintsApi;
