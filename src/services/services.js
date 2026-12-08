import axios from "axios";
import { notifyError, notifySuccess } from "../components/toast/notify";
import { API_URL, PROJECTS_PATH } from "../config";

export { PROJECTS_PATH };

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isRetryable(error) {
  const status = error && error.response && error.response.status;
  if (!status) {
    return true;
  }
  return status === 502 || status === 503 || status === 504 || status >= 500;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function postWithRetry(url, data, config, attemptsLeft) {
  return axios.post(url, data, config).catch((error) => {
    if (attemptsLeft > 1 && isRetryable(error)) {
      return delay(5000).then(() =>
        postWithRetry(url, data, config, attemptsLeft - 1)
      );
    }
    throw error;
  });
}

export function save_file(data) {
  return postWithRetry(
    `${API_URL}/save`,
    data,
    {
      params: {
        path: PROJECTS_PATH,
      },
      timeout: 90000,
    },
    3
  )
    .then((response) => {
      notifySuccess(
        'Your application "' + data.name + '" is ' + response.data
      );
      return response.data;
    })
    .catch(function (error) {
      const detail =
        (error &&
          error.response &&
          error.response.data &&
          (error.response.data.message || error.response.data.error)) ||
        (error && error.message) ||
        "Could not save the application";
      notifyError(detail);
      return null;
    });
}

export function getApplicationList() {
  return axios
    .get(`${API_URL}/getall`, { timeout: 20000 })
    .then((response) => {
      return isPlainObject(response.data) ? response.data : {};
    })
    .catch(function () {
      // A sleeping host or an uninitialized jar should not block creating an app.
      return {};
    });
}

export function getApplicationJson(appName) {
  return axios
    .get(`${API_URL}/getjson`, {
      params: {
        name: appName,
      },
      timeout: 60000,
    })
    .then((response) => {
      return response.data || null;
    })
    .catch(function (error) {
      notifyError(
        (error && error.message) || "Cannot retrieve application data"
      );
      return null;
    });
}
