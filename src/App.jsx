import GlobeVisitors from './components/GlobeVisitors';
import './App.css'; 

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <GlobeVisitors
        ordersCountries={['Algeria', 'Egypt', 'France']}
        focus={{ lat: 35.38, lng: 10.1815, altitude: 2 }}
        countryVisits={[
          { x: 'DZ', y: 100 },
          { x: 'EG', y: 50 },
          { x: 'FR', y: 75 },
        ]}
      />
    </div>
  );
}

export default App;