import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Screens from './screens/SensorDashboard'

const App = () => {
	return (
		<BrowserRouter>
			<Routes>
				{/* <Route path='/' element={<Login />} /> */}
				<Route path='/dashboard' element={<Screens />} />
				{/* <Route path='/login' element={<Login />} /> */}
			</Routes>
		</BrowserRouter>
	)
}

export default App
