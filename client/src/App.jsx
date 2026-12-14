import { Provider } from "react-redux";
import AppRouter from "./app/router";
import store from "./app/store";

const App = () => {
  return (
    <Provider store={store}>
      <AppRouter />
    </Provider>
  );
};

export default App;
