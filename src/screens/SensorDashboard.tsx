import { api } from '@/api/axios'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from '@/components/ui/chart'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import { logsData, shelterData } from '@/contstants/constants'
import {
	Dht,
	Log,
	OnLogRow,
	SensorsTick,
	SensorsTick2,
	Shelter,
} from '@/lib/interface/sersorTypes'
import { Droplet, Flame, Gauge, Power } from 'lucide-react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { BiHappy } from 'react-icons/bi'
import { useNavigate } from 'react-router-dom'
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	XAxis,
	YAxis,
} from 'recharts'
import ShelterModal from './ShelterModal'

type dhtMap = Record<string, Dht[]>

const MAX_POINTS = 40
const LOG_LIMIT = 150
const API_BASE_URL = 'http://localhost:8080'

function clamp(n: number, min: number, max: number) {
	return Math.max(min, Math.min(max, n))
}

function ts() {
	const d = new Date()
	return d.toLocaleTimeString([], { hour12: false })
}

function nextValue(prev: number, delta: number, min: number, max: number) {
	return clamp(prev + (Math.random() * 2 - 1) * delta, min, max)
}

export default function SensorDashboard() {
	// Live time-series for both sensors on a shared timeline

	const navigate = useNavigate()
	const [shelters, setShelters] = useState<Shelter[]>(shelterData)
	// const [shelters, setShelters] = useState<Shelter[]>([])
	const [logs, setLogs] = useState<Log[]>(logsData)
	// const [logs, setLogs] = useState<Log[]>([])
	const [showModal, setShowModal] = useState(false)
	const [selectedShelter, setSelectedShelter] = useState<Shelter | null>(null)
	const [dhtMap, setDhtMap] = useState<dhtMap>({})
	const [searchTerm, setSearchTerm] = useState('')
	const [filterDevice, setFilterDevice] = useState('')
	const [currentPage, setCurrentPage] = useState(1)

	console.log('filterDevice:', filterDevice)

	const PAGE_SIZE = 10

	const filteredLogs = useMemo(() => {
		return logs.filter(log => {
			const matchesSearch =
				log.shelterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
				log.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
				log.device.toLowerCase().includes(searchTerm.toLowerCase())

			const matchesDevice = filterDevice
				? log.shelterName === filterDevice
				: true

			return matchesSearch && matchesDevice
		})
	}, [logs, searchTerm, filterDevice])

	// Pagination uchun slice
	const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE)

	const paginatedLogs = useMemo(() => {
		const start = (currentPage - 1) * PAGE_SIZE
		return filteredLogs.slice(start, start + PAGE_SIZE)
	}, [filteredLogs, currentPage])

	const handlePageChange = (page: number) => {
		if (page < 1 || page > totalPages) return
		setCurrentPage(page)
	}

	function turnOnAirconditioner(shelter: number, cur: boolean) {
		let mode = 'ON'

		if (cur) {
			mode = 'OFF'
		}

		api
			.get(`${API_BASE_URL}/api/v1/aircon/activate`, {
				params: {
					shelter,
					mode,
				},
			})
			.then(() => {
				fetchLogs()
				setShelters(prev =>
					prev.map(s => (s.id === shelter ? { ...s, airconditioner: !cur } : s))
				)
			})
	}

	const fetchShelters = () => {
		const token = localStorage.getItem('token')
		if (!token) return

		api
			.get(`${API_BASE_URL}/api/v1/shelter/list`)
			.then(res => setShelters(res.data))
			.catch(() => console.log('쉘터 리스트 실패'))
	}

	const fetchLogs = () => {
		const token = localStorage.getItem('token')
		if (!token) return

		api
			.get(`${API_BASE_URL}/api/v1/log/list`)
			.then(res => setLogs(res.data))
			.catch(() => console.log('로그 리스트 실패'))
	}

	const fetchDhts = () => {
		const token = localStorage.getItem('token')
		if (!token) return

		api
			.get(`${API_BASE_URL}/api/v1/dht/list`)
			.then(res => {
				setDhtMap(res.data)
			})
			.catch(() => console.log('온습도 리스트 실패'))
	}

	useEffect(() => {
		const token = localStorage.getItem('token')

		// if (!token) {
		// 	navigate('/login')
		// }

		// api
		// 	.get(`${API_BASE_URL}/api/v1/user/info`)
		// 	.then(() => {})
		// 	.catch(() => {
		// 		localStorage.removeItem('token')
		// 		navigate('/login')
		// 	})
	}, [navigate])

	useEffect(() => {
		const token = localStorage.getItem('token')

		if (!token) {
			// 토큰 없으면 로그인 페이지 이동 처리 등
			return
		}

		// 컴포넌트 마운트 시 한번 호출
		fetchShelters()
		fetchLogs()
		fetchDhts()

		// 10초마다 반복 호출
		const interval = setInterval(() => {
			fetchShelters()
			fetchLogs()
			fetchDhts()
		}, 1000 * 60)

		// 컴포넌트 언마운트 시 interval 정리
		return () => clearInterval(interval)
	}, [])

	const [data, setData] = useState<SensorsTick[]>(() => {
		const seed: SensorsTick = {
			time: ts(),
			humidity1: 55,
			temperature1: 24,
		}
		return Array.from({ length: 10 }).map(() => ({
			time: ts(),
			humidity1: clamp(seed.humidity1 + (Math.random() - 0.5) * 6, 30, 80),
			temperature1: clamp(
				seed.temperature1 + (Math.random() - 0.5) * 4,
				10,
				45
			),
			// airTemp1: clamp(seed.airTemp1 + (Math.random() - 0.5) * 3, 5, 50),
			// humidity2: clamp(seed.humidity2 + (Math.random() - 0.5) * 6, 30, 80),
			// temperature2: clamp(
			// 	seed.temperature2 + (Math.random() - 0.5) * 4,
			// 	10,
			// 	45
			// ),
			// airTemp2: clamp(seed.airTemp2 + (Math.random() - 0.5) * 3, 5, 50),
		}))
	})

	const [data2, setData2] = useState<SensorsTick2[]>(() => {
		const seed: SensorsTick2 = {
			time: ts(),
			humidity2: 48,
			temperature2: 25,
		}
		return Array.from({ length: 10 }).map(() => ({
			time: ts(),
			humidity2: clamp(seed.humidity2 + (Math.random() - 0.5) * 6, 30, 80),
			temperature2: clamp(
				seed.temperature2 + (Math.random() - 0.5) * 4,
				10,
				45
			),
		}))
	})

	// Frontend-controlled statuses (no auto toggling)
	const [status1, setStatus1] = useState<'ON' | 'OFF'>('OFF')
	const [status2, setStatus2] = useState<'ON' | 'OFF'>('OFF')

	// ON status log
	const [onLog, setOnLog] = useState<OnLogRow[]>([])
	const idRef = useRef(1)

	const modalInfo = (id: number) => {
		const shelter = shelters.find(item => item.id === id) || null
		setSelectedShelter(shelter)
		setShowModal(true)
	}

	// Global run/pause for auto updates
	const [running, setRunning] = useState(true)

	const current = data[data.length - 1] ?? {
		humidity1: 0,
		temperature1: 0,
		airTemp1: 0,
		humidity2: 0,
		temperature2: 0,
		airTemp2: 0,
	}

	// Simulate sensor updates every 3s
	useEffect(() => {
		if (!running) return
		const interval = setInterval(() => {
			setData(prev => {
				const last = prev[prev.length - 1] ?? prev[0]
				const next: SensorsTick = {
					time: ts(),
					humidity1: nextValue(last?.humidity1 ?? 55, 3.2, 25, 90),
					temperature1: nextValue(last?.temperature1 ?? 24, 1.6, 10, 45),
				}

				// While status is ON, log a row for each sensor on every tick
				setOnLog(log => {
					const rows: OnLogRow[] = []
					if (status1 === 'ON') {
						rows.push({
							id: idRef.current++,
							sensor: 1,
							time: next.time,
							humidity: Number(next.humidity1.toFixed(1)),
							temperature: Number(next.temperature1.toFixed(1)),
							status: 'ON',
						})
					}

					if (rows.length === 0) return log
					const updated = [...rows, ...log]
					return updated.slice(0, LOG_LIMIT)
				})

				const updated = [...prev, next]
				return updated.slice(-MAX_POINTS)
			})
		}, 10000)
		return () => clearInterval(interval)
	}, [running, status1, status2])

	useEffect(() => {
		if (!running) return
		const interval = setInterval(() => {
			setData2(prev => {
				const last = prev[prev.length - 1] ?? prev[0]
				const next: SensorsTick2 = {
					time: ts(),
					humidity2: nextValue(last?.humidity2 ?? 50, 3.0, 25, 90),
					temperature2: nextValue(last?.temperature2 ?? 25, 1.4, 10, 45),
				}

				// While status is ON, log a row for each sensor on every tick
				setOnLog(log => {
					const rows: OnLogRow[] = []

					if (status2 === 'ON') {
						rows.push({
							id: idRef.current++,
							sensor: 2,
							time: next.time,
							humidity: Number(next.humidity2.toFixed(1)),
							temperature: Number(next.temperature2.toFixed(1)),
							status: 'ON',
						})
					}
					if (rows.length === 0) return log
					const updated = [...rows, ...log]
					return updated.slice(0, LOG_LIMIT)
				})

				const updated = [...prev, next]
				return updated.slice(-MAX_POINTS)
			})
		}, 10000)
		return () => clearInterval(interval)
	}, [running, status1, status2])

	// Chart configs (keys map to CSS vars in ChartContainer)
	const humidityTempConfig = useMemo(
		() => ({
			humidity1: { label: 'S1 습도 (%)', color: '#14b8a6' }, // teal-500
			temperature1: { label: 'S1 온도 (°C)', color: '#f59e0b' }, // amber-500
		}),
		[]
	)

	const humidityTempConfig2 = useMemo(
		() => ({
			humidity2: { label: 'S2 습도 (%)', color: '#10b981' }, // emerald-500
			temperature2: { label: 'S2 온도 (°C)', color: '#fb923c' }, // orange-400
		}),
		[]
	)

	// const airTempConfig = useMemo(
	// 	() => ({
	// 		airTemp1: { label: 'S1 Air 온도 (°C)', color: '#f43f5e' }, // rose-500
	// 		airTemp2: { label: 'S2 Air 온도 (°C)', color: '#84cc16' }, // lime-500
	// 	}),
	// 	[]
	// )

	return (
		<div className='flex mx-auto min-h-svh w-full flex-col bg-white'>
			<header className='border-b'>
				<div className='mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 md:py-6'>
					<div>
						<h1 className='text-xl font-semibold tracking-tight md:text-2xl'>
							센서 모니터링 대시보드
						</h1>
					</div>{' '}
				</div>
			</header>

			<main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 md:py-8'>
				{/* Sensor summary cards */}
				{/* Removed erroneous shelters[0].map section */}

				<div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
					{shelters.map((shelter, index) => (
						<React.Fragment key={shelter.id}>
							{/* Card */}
							<Card>
								<CardHeader className='pb-2'>
									<div className='flex items-center justify-between'>
										<CardTitle>
											<h1
												onClick={() => modalInfo(shelter.id)}
												className='cursor-pointer'
											>
												{shelter.name}
											</h1>
											<br />
											<br />
											{shelter.address}
										</CardTitle>
										<div className='flex items-center gap-2'>
											<span
												className={`inline-block h-2.5 w-2.5 rounded-full ${
													shelter.airconditioner
														? 'bg-emerald-500'
														: 'bg-zinc-500'
												}`}
											/>
											<Badge
												className='border border-gray-500'
												variant={
													shelter.airconditioner ? 'default' : 'secondary'
												}
											>
												{shelter.airconditioner ? 'ON' : 'OFF'}
											</Badge>
											<Button
												size='sm'
												variant={
													shelter.airconditioner ? 'destructive' : 'outline'
												}
												onClick={() =>
													turnOnAirconditioner(
														shelter.id,
														shelter.airconditioner
													)
												}
												className={`ml-1 border border-gray-400 ${
													shelter.airconditioner ? 'bg-blue-700 text-white' : ''
												}`}
											>
												<Power className='mr-1 h-4 w-4' />
												{shelter.airconditioner ? 'Turn OFF' : 'Turn ON'}
											</Button>
										</div>
									</div>
								</CardHeader>
								<CardContent className='grid grid-cols-3 gap-3'>
									<div className='rounded-lg border p-3'>
										<div className='flex items-center justify-between'>
											<span className='text-xs text-muted-foreground'>
												온도
											</span>
											<Flame className='h-4 w-4 text-amber-500' />
										</div>
										<div className='mt-2 text-xl font-semibold'>
											{shelter.temperature.toFixed(1)}°C
										</div>
									</div>
									<div className='rounded-lg border p-3'>
										<div className='flex items-center justify-between'>
											<span className='text-xs text-muted-foreground'>
												습도
											</span>
											<Droplet className='h-4 w-4 text-teal-500' />
										</div>
										<div className='mt-2 text-xl font-semibold'>
											{shelter.humidity.toFixed(1)}%
										</div>
									</div>
									<div className='rounded-lg border p-3'>
										<div className='flex items-center justify-between'>
											<span className='text-xs text-muted-foreground'>
												에어컨 온도
											</span>
											<Gauge className='h-4 w-4 text-rose-500' />
										</div>
										<div className='mt-2 text-xl font-semibold'>
											{shelter.airTemp.toFixed(0)}°C
										</div>
									</div>
									<div className='rounded-lg border p-3'>
										<div className='flex items-center justify-between'>
											<span className='text-xs text-muted-foreground'>
												공기질
											</span>
											<Gauge className='h-4 w-4 text-rose-500' />
										</div>
										<div className='mt-2 text-xl font-semibold'>
											{shelter.airTemp.toFixed(0)}°C
										</div>
									</div>
									<div className='rounded-lg border p-3'>
										<div className='flex items-center justify-between'>
											<span className='text-xs text-muted-foreground'>
												전력량
											</span>
											<Gauge className='h-4 w-4 text-rose-500' />
										</div>
										<div className='mt-2 text-xl font-semibold'>
											<BiHappy />
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Chart */}
							<Card>
								<CardHeader className='pb-0'>
									<CardTitle>온·습도 차트</CardTitle>
								</CardHeader>
								<CardContent className='pt-4'>
									<ChartContainer
										className='h-[240px] w-full'
										config={humidityTempConfig as any}
									>
										<ResponsiveContainer width='100%' height='100%'>
											<LineChart
												data={data}
												margin={{ left: 12, right: 12, top: 12, bottom: 12 }}
											>
												<CartesianGrid strokeDasharray='3 3' vertical={false} />
												<XAxis dataKey='time' tickMargin={8} minTickGap={24} />
												<YAxis tickMargin={8} width={46} />
												<ChartTooltip content={<ChartTooltipContent />} />
												<ChartLegend content={<ChartLegendContent />} />
												<Line
													type='monotone'
													dot={false}
													dataKey='humidity1'
													stroke='var(--color-humidity1)'
													strokeWidth={2}
												/>
												<Line
													type='monotone'
													dot={false}
													dataKey='temperature1'
													stroke='var(--color-temperature1)'
													strokeWidth={2}
												/>
												<Line
													type='monotone'
													dot={false}
													dataKey='humidity2'
													stroke='var(--color-humidity2)'
													strokeWidth={2}
												/>
												<Line
													type='monotone'
													dot={false}
													dataKey='temperature2'
													stroke='var(--color-temperature2)'
													strokeWidth={2}
												/>
											</LineChart>
										</ResponsiveContainer>
									</ChartContainer>
								</CardContent>
							</Card>
						</React.Fragment>
					))}
				</div>

				{/* ON Status Log Table */}
				<section className='grid grid-cols-1'>
					<Card>
						<CardHeader>
							<CardTitle>
								쉘터 명 | 시간 | 온도 | 습도 | ON/OFF 상태 로그
							</CardTitle>
						</CardHeader>
						<CardContent>
							{/* Filter controls */}
							<div className='mb-4 flex flex-wrap gap-4 items-center justify-end'>
								{/* Search input */}
								<input
									type='text'
									placeholder='검색...'
									value={searchTerm}
									onChange={e => {
										setSearchTerm(e.target.value)
										setCurrentPage(1)
									}}
									className='border rounded px-3 py-1'
								/>

								{/* Device select */}
								<select
									value={filterDevice}
									onChange={e => {
										setFilterDevice(e.target.value)
										setCurrentPage(1)
									}}
									className='border rounded px-3 py-1'
								>
									<option value=''>All Devices</option>
									<option value='Central Park Shelter'>
										Central Park Shelter
									</option>
									<option value='Riverside Shelter'>Riverside Shelter</option>
									{/* Qo'shimcha device lar bo'lsa qo'shish mumkin */}
								</select>
							</div>

							<div className='w-full overflow-auto h-[50vh]'>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead className='w-[80px]'>#</TableHead>
											<TableHead>쉘터 명</TableHead>
											<TableHead>시간 표시</TableHead>
											<TableHead>상태</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{paginatedLogs.length === 0 ? (
											<TableRow>
												<TableCell
													colSpan={7}
													className='text-center text-sm text-muted-foreground'
												>
													현재 ON 기록이 없습니다. 업데이트를 기다리는
													중입니다...
												</TableCell>
											</TableRow>
										) : (
											paginatedLogs.map((log, index) => (
												<TableRow key={log.id}>
													<TableCell className='font-medium w-30'>
														{(currentPage - 1) * PAGE_SIZE + index + 1}
													</TableCell>
													<TableCell className='w-100'>
														{log.shelterName}
													</TableCell>
													<TableCell className='w-100'>
														{log.created.split('.')[0].replace('T', ' ')}
													</TableCell>
													<TableCell>
														{log.device === 'aircon'
															? log.command === 'ON'
																? '에어컨 켜짐'
																: '에어컨 꺼짐'
															: log.device === 'tv'
															? log.command === 'ON'
																? 'TV 켜짐'
																: 'TV 꺼짐'
															: '알 수 없는 명령'}
													</TableCell>
												</TableRow>
											))
										)}
									</TableBody>
								</Table>
							</div>

							{/* Pagination controls */}
							<div className='mt-4 flex justify-center gap-2'>
								<button
									onClick={() => handlePageChange(currentPage - 1)}
									disabled={currentPage === 1}
									className='px-3 py-1 border rounded disabled:opacity-50'
								>
									Previous
								</button>

								{[...Array(totalPages)].map((_, i) => (
									<button
										key={i}
										onClick={() => handlePageChange(i + 1)}
										className={`px-3 py-1 border rounded ${
											currentPage === i + 1 ? 'bg-blue-600 text-white' : ''
										}`}
									>
										{i + 1}
									</button>
								))}

								<button
									onClick={() => handlePageChange(currentPage + 1)}
									disabled={currentPage === totalPages}
									className='px-3 py-1 border rounded disabled:opacity-50'
								>
									Next
								</button>
							</div>
						</CardContent>
					</Card>
				</section>
			</main>
			<ShelterModal
				show={showModal}
				onClose={() => setShowModal(false)}
				data={selectedShelter}
			/>
		</div>
	)
}
