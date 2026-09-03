import api from "./api";

export const getHomeData = async () => {
  try {
    const response = await api.get("/home");

    return response.data;
  } catch (error) {
    console.error(error);

    throw error;
  }
};
