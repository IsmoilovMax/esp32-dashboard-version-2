import { useState } from 'react'
import { api } from '../api/axios'

const API_BASE_URL = 'http://localhost:8080'

// 로그인 API 요청 함수
const login = async (userId: string, password: string) => {
	return api.post(`${API_BASE_URL}/api/v1/user/login`, {
		userId,
		password,
	})
}

export default function CenteredLogin() {
	const [userId, setId] = useState('')
	const [password, setPassword] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	// 로그인 핸들러
	const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		// 간단한 입력값 검증
		if (!userId || !password) {
			setError('아이디와 비밀번호를 모두 입력하세요.')
			return
		}

		try {
			setLoading(true)
			setError(null)

			const { data } = await login(userId, password)
			console.log('[LOGIN SUCCESS]', data)

			// 토큰 저장 & 리디렉션
			localStorage.setItem('token', data.token)
			location.replace('/dashboard')
		} catch (err) {
			console.error('[LOGIN ERROR]', err)
			setError('로그인에 실패했습니다. 아이디 또는 비밀번호를 확인하세요.')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='min-h-screen flex items-center justify-center bg-gray-50 p-6'>
			<div className='w-full max-w-md bg-white rounded-2xl shadow-lg p-8'>
				<h1 className='text-center text-3xl font-bold mb-6'>로그인</h1>

				<form className='space-y-6' onSubmit={handleLogin}>
					<div>
						<label htmlFor='id' className='block text-sm font-medium mb-2'>
							아이디
						</label>
						<input
							id='id'
							name='id'
							type='text'
							value={userId}
							onChange={e => setId(e.target.value)}
							className='w-full text-xl p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-400'
							placeholder='아이디를 입력하세요'
							autoComplete='username'
						/>
					</div>

					<div>
						<label
							htmlFor='password'
							className='block text-sm font-medium mb-2'
						>
							비밀번호
						</label>
						<input
							id='password'
							name='password'
							type='password'
							value={password}
							onChange={e => setPassword(e.target.value)}
							className='w-full text-xl p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-400'
							placeholder='비밀번호를 입력하세요'
							autoComplete='current-password'
						/>
					</div>

					{error && (
						<div className='text-red-500 text-sm text-center'>{error}</div>
					)}

					<button
						type='submit'
						disabled={loading}
						className={`w-full py-3 text-lg font-semibold rounded-lg ${
							loading ? 'bg-sky-300' : 'bg-sky-500 hover:bg-sky-600'
						} text-white transition`}
					>
						{loading ? '로그인 중...' : '로그인'}
					</button>

					<div className='text-center text-sm text-gray-500'>
						비밀번호를 잊으셨나요?{' '}
						<button type='button' className='text-sky-600 underline'>
							복구
						</button>
					</div>
				</form>
			</div>
		</div>
	)
}
