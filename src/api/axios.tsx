import axios from 'axios'

const API_BASE_URL = 'http://192.168.10.33:8080'

export const api = axios.create({
	baseURL: API_BASE_URL,
	withCredentials: true,
	headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
	const token = localStorage.getItem('token')
	if (token) config.headers.Authorization = `Bearer ${token}`
	return config
})
