import React from 'react'

interface Shelter {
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

interface ModalProps {
	show: boolean
	onClose: () => void
	data: Shelter | null
}

const ShelterModal: React.FC<ModalProps> = ({ show, onClose, data }) => {
	if (!show) return null

	return (
		<div style={styles.backdrop}>
			<div style={styles.modal} className='text-[24px]'>
				<h2>쉘터 정보</h2>
				{data ? (
					<>
						<p>
							<strong>ID : </strong> {data.id}
						</p>
						<p>
							<strong>이름 : </strong> {data.name}
						</p>
						<p>
							<strong>주소 :</strong> {data.address}
						</p>
						<p>
							<strong>등록 날짜 : </strong>{' '}
							{data.modified
								? data.modified.substring(0, 10)
								: data.created.substring(0, 10)}
						</p>
						<p>
							<strong>WIFI ADDRESS : </strong> {data.wifiAddress}
						</p>
						<p>
							<strong>WIFI PASSWORD : </strong> {data.wifiPassword}
						</p>
					</>
				) : (
					<p>데이터 없음</p>
				)}
				<div className='flex w-full justify-end gap-2'>
					<button
						onClick={onClose}
						className='flex  px-5 border border-gray-500 bg-blue-800 text-white cursor-pointer'
					>
						수정
					</button>
					<button
						onClick={onClose}
						className='flex  px-5 border border-gray-500 bg-blue-800 text-white cursor-pointer'
					>
						닫기
					</button>
				</div>
			</div>
		</div>
	)
}

export default ShelterModal

const styles: { [key: string]: React.CSSProperties } = {
	backdrop: {
		position: 'fixed',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
		backgroundColor: 'rgba(0,0,0,0.5)',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},
	modal: {
		background: '#fff',
		padding: '20px',
		borderRadius: '8px',
		height: '350px',
		minWidth: '600px',
	},
}
