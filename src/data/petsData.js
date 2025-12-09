// Статические данные питомцев для Этапа 1
// Только для демонстрации UI, без логики

export const petsData = [
  {
    id: 1,
    name: "Барсик",
    type: "Кошка",
    breed: "Британская",
    age: 3,
    avatar: "🐱",
    lastVaccination: "2024-11-15",
    nextVaccination: "2025-11-15",
    medicalRecords: [
      {
        id: "1-a",
        date: "2024-11-15",
        type: "Вакцина",
        description: "Комплексная прививка",
        vet: "Dr. Ivanov",
        nextReminder: "2025-11-10"
      }
    ]
  },
  {
    id: 2,
    name: "Шарик",
    type: "Собака", 
    breed: "Лабрадор",
    age: 2,
    avatar: "🐶",
    lastVaccination: "2024-12-01",
    nextVaccination: "2025-12-01",
    medicalRecords: [
      {
        id: "2-a",
        date: "2024-12-01",
        type: "Вакцина",
        description: "Бешенство",
        vet: "Dr. Petrov",
        nextReminder: "2025-12-01"
      },
      {
        id: "2-b",
        date: "2025-03-01",
        type: "Дегельминтизация",
        description: "Плановая обработка",
        vet: "Dr. Petrov",
        nextReminder: "2025-09-01"
      }
    ]
  },
  {
    id: 3,
    name: "Мурка",
    type: "Кошка",
    breed: "Дворовая",
    age: 1,
    avatar: "🐈",
    lastVaccination: "2025-01-10",
    nextVaccination: "2026-01-10",
    medicalRecords: []
  },
  {
    id: 4,
    name: "Рекс",
    type: "Собака",
    breed: "Овчарка",
    age: 4,
    avatar: "🐕",
    lastVaccination: "2024-10-20",
    nextVaccination: "2025-10-20",
    medicalRecords: [
      {
        id: "4-a",
        date: "2024-10-20",
        type: "Вакцина",
        description: "Чума, парвовирус",
        vet: "Dr. Sidorov",
        nextReminder: "2025-10-15"
      }
    ]
  }
];
