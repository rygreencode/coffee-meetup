import { AppProvider } from './context/AppContext';
import { LocationInput } from './components/LocationInput';
import { Map } from './components/Map';
import { CoffeeShopList } from './components/CoffeeShopList';
import './App.css';

function App() {
  return (
    <AppProvider>
      <div className="app">
        <header className="header">
          <h1>Coffee Meetup Finder</h1>
          <p>Find the perfect coffee spot between you and a friend</p>
        </header>

        <main className="main">
          <aside className="sidebar">
            <LocationInput />
            <CoffeeShopList />
          </aside>

          <section className="map-section">
            <Map />
          </section>
        </main>
      </div>
    </AppProvider>
  );
}

export default App;
