import toast from "react-hot-toast";
import api from "../utils/api.utils";
import { apiUrls } from "../utils/constants/api.constants";

export const uploadImage = async (file, category, onUploadProgress) => {
  const formData = new FormData();
  console.log("File-=-=-=-=-=-=",file);
  
  if (file) {
    const fileName = file.name;
    const modifiedFileName = fileName.replace(/\.(?=.*\.)/g, "_"); // removes extra dots from filename
    const modifiedFile = new File([file], modifiedFileName, { type: file.type });
    //formData.append("image", modifiedFile);
    //temp Fixx to uplod images to backenddev urls
    formData.append("file", modifiedFile);
    console.log(formData,"-=-=-=-=-=formData-=-");
    
  }

  try {
    const token = localStorage.getItem("adminToken");
    // const response = await api.post('https://backenddev.cureka.com/upload', formData, {
    const response = await api.post(apiUrls.fileUploadUrl, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
      // onUploadProgress: (progressEvent) => {
      //   const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      //   onUploadProgress(percentCompleted);
      // },
    });
    return response.data;
  } catch (error) {
    toast.error(error?.response.data.message);
    console.error("Upload failed:", error);
    throw error;
  }
};

