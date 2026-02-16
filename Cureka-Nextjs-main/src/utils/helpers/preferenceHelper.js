import * as Yup from "yup";

const fileMaxSize = 5 * 1024 * 1024;
const thumbnailImageResolution = {
  height: 250,
  width: 250,
};

export const validationSchema = Yup.object().shape({
  name: Yup.string().required("Preference name is required"),


});

export const initialValues = {
  name: "",
  status: "Active",
  // artical_type_id: null,
};
