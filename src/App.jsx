import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CRMProvider } from './context/CRMContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Prospects from './pages/Prospects';
import ProspectForm from './pages/ProspectForm';
import ProspectDetail from './pages/ProspectDetail';
import Pipeline from './pages/Pipeline';
import Entretiens from './pages/Entretiens';
import EntretienForm from './pages/EntretienForm';
import Stagiaires from './pages/Stagiaires';
import StagiaireDetail from './pages/StagiaireDetail';
import StagiaireEdit from './pages/StagiaireEdit';
import ParcoursVAE from './pages/ParcoursVAE';
import Jurys from './pages/Jurys';
import JuryDetail from './pages/JuryDetail';
import JuryForm from './pages/JuryForm';
import Questionnaires from './pages/Questionnaires';
import Qualite from './pages/Qualite';

function App() {
  return (
    <BrowserRouter>
      <CRMProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="prospects" element={<Prospects />} />
            <Route path="prospects/nouveau" element={<ProspectForm />} />
            <Route path="prospects/:id" element={<ProspectDetail />} />
            <Route path="prospects/:id/edit" element={<ProspectForm />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="entretiens" element={<Entretiens />} />
            <Route path="entretiens/nouveau" element={<EntretienForm />} />
            <Route path="stagiaires" element={<Stagiaires />} />
            <Route path="stagiaires/:id" element={<StagiaireDetail />} />
            <Route path="stagiaires/:id/edit" element={<StagiaireEdit />} />
            <Route path="parcours-vae" element={<ParcoursVAE />} />
            <Route path="jurys" element={<Jurys />} />
            <Route path="jurys/nouveau" element={<JuryForm />} />
            <Route path="jurys/:id" element={<JuryDetail />} />
            <Route path="questionnaires" element={<Questionnaires />} />
            <Route path="qualite" element={<Qualite />} />
          </Route>
        </Routes>
      </CRMProvider>
    </BrowserRouter>
  );
}

export default App;
