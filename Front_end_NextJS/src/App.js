import logo from './logo.svg';
import './App.css';
import "./assets/sass/ui.scss";
import "./assets/sass/responsive.scss";
import "./assets/sass/bootstrap.scss";
import Header from './layouts/Header';
import Footer from './layouts/Footer';
import Main from './layouts/Main';
import Subscribe from './page/Subsribe';

import { useLocation } from 'react-router-dom';
import ChatAILayout from './layouts/ChatAILayout';
import ChatAIView from './page/chatAI/ChatAIView'; // Thêm import này

function App() {
  const location = useLocation();

  return (
    
      <div className="app-container">
        
        <Header />
        <Main />
        {location.pathname !== '/' && <Subscribe />}
        <ChatAILayout />
        <Footer />
        {/* ChatAIView sẽ được render bởi ChatAILayout */}
      </div>
    
  );
}

export default App;