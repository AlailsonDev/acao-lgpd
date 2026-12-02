import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './ui/App';
import { installDebug } from './debug';

installDebug();

createRoot(document.getElementById('root')!).render(<App />);
