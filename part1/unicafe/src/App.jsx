import { useState } from 'react'

// TODO 1.6: tombol good, neutral, bad beserta jumlahnya
// TODO 1.7: total, rata-rata, dan persentase positif
// TODO 1.8: pindahkan statistik ke komponen Statistics
// TODO 1.9: tampilkan statistik hanya jika sudah ada feedback
// TODO 1.10: komponen Button dan StatisticLine
// TODO 1.11: tampilkan statistik dalam tabel HTML

const App = () => {
  // simpan jumlah klik tiap tombol di state masing-masing
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)

  return (
    <div>
      code here
    </div>
  )
}

export default App
