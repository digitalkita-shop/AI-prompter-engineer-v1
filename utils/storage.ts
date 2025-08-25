
import { LOCAL_STORAGE_KEY } from '../constants';

export const getAuth = (): boolean => {
  return sessionStorage.getItem("isAuthorized") === "true";
};

export const setAuth = (isAuthorized: boolean): void => {
  sessionStorage.setItem("isAuthorized", String(isAuthorized));
};

export const getLastSession = (): any | null => {
  try {
    const sessionData = localStorage.getItem(LOCAL_STORAGE_KEY);
    return sessionData ? JSON.parse(sessionData) : null;
  } catch (error) {
    console.error("Failed to parse last session:", error);
    return null;
  }
};

export const setLastSession = (state: any): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save session:", error);
  }
};

export const clearLastSession = (): void => {
  localStorage.removeItem(LOCAL_STORAGE_KEY);
};
