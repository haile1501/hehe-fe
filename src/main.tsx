import * as ReactDOM from "react-dom/client";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { NotificationProvider } from "./contexts/notification-context";

import "./main.css";

const router = createBrowserRouter(routes);
const theme = createTheme({
  palette: {
    primary: {
      main: "#2f846f",
      dark: "#216152",
      light: "#4ca38d",
    },
    secondary: {
      main: "#ed6c02",
    },
    background: {
      default: "#f4f6f8",
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <RouterProvider router={router} />
      </NotificationProvider>
    </ThemeProvider>
  </Provider>,
);
