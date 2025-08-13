
export type SensorsTick = {
	time: string
	humidity1: number
	temperature1: number

}

export type SensorsTick2 = {
	time: string
	humidity2: number
	temperature2: number

}

export type OnLogRow = {
	id: number
	sensor: 1 | 2
	time: string
	humidity: number
	temperature: number

	status: 'ON' | 'OFF'
}

export type user = {
	id: number
	userId: string
	password: string
	name: string
	email: string
	role: string
	created: Date
	modified: Date
}

export interface Shelter {
	id: number
	name: string
	address: string
	airconditioner: boolean
	tv: boolean
	created: string
	modified: string | null
	airTemp: number
	temperature: number
	humidity: number
	wifiAddress: string | null
	wifiPassword: string
}

 export interface Log {
	id: number
	command: string
	device: string
	created: string
	modified: string | null
	shelterId: number
	shelterName: string
}

export type Dht = {
	id: number
	temperature: number
	humidity: number
	created: string
	modified: string
}