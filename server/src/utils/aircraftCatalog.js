const seatPositionForLetters = (letters, letter) => {
  const index = letters.indexOf(letter);

  if (index === 0 || index === letters.length - 1) return 'window';

  const leftMid = Math.floor((letters.length - 1) / 2);
  const rightMid = Math.ceil(letters.length / 2);

  if (index === leftMid || index === rightMid) return 'aisle';

  return 'middle';
};

const buildCabinSeats = (cabinClass, rowStart, rowEnd, letters) => {
  const seats = [];

  for (let row = rowStart; row <= rowEnd; row += 1) {
    letters.forEach((letter) => {
      seats.push({
        row,
        seatNumber: `${row}${letter}`,
        cabinClass,
        position: seatPositionForLetters(letters, letter),
        status: 'available',
      });
    });
  }

  return seats;
};

const aircraftCatalog = [
  {
    code: 'A320',
    label: 'Airbus A320neo',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 2, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'business', rowStart: 3, rowEnd: 6, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'economy', rowStart: 7, rowEnd: 28, letters: ['A', 'B', 'C', 'D', 'E', 'F'] },
    ],
  },
  {
    code: 'A321',
    label: 'Airbus A321XLR',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 3, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'business', rowStart: 4, rowEnd: 8, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'economy', rowStart: 9, rowEnd: 33, letters: ['A', 'B', 'C', 'D', 'E', 'F'] },
    ],
  },
  {
    code: 'B737',
    label: 'Boeing 737-800',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 3, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'business', rowStart: 4, rowEnd: 7, letters: ['A', 'C', 'D', 'F'] },
      { cabinClass: 'economy', rowStart: 8, rowEnd: 30, letters: ['A', 'B', 'C', 'D', 'E', 'F'] },
    ],
  },
  {
    code: 'B787',
    label: 'Boeing 787-9 Dreamliner',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 2, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'business', rowStart: 3, rowEnd: 8, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'economy', rowStart: 9, rowEnd: 34, letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'] },
    ],
  },
  {
    code: 'B777',
    label: 'Boeing 777-300ER',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 2, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'business', rowStart: 3, rowEnd: 9, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'economy', rowStart: 10, rowEnd: 39, letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'] },
    ],
  },
  {
    code: 'A350',
    label: 'Airbus A350-900',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 2, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'business', rowStart: 3, rowEnd: 8, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'economy', rowStart: 9, rowEnd: 36, letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'] },
    ],
  },
  {
    code: 'A380',
    label: 'Airbus A380-800',
    cabins: [
      { cabinClass: 'first', rowStart: 1, rowEnd: 3, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'business', rowStart: 4, rowEnd: 12, letters: ['A', 'D', 'G', 'K'] },
      { cabinClass: 'economy', rowStart: 20, rowEnd: 55, letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'] },
    ],
  },
];

const findAircraft = (identifier) => {
  if (!identifier) return aircraftCatalog[0];

  const normalized = identifier.trim().toLowerCase();

  return (
    aircraftCatalog.find(
      (aircraft) =>
        aircraft.code.toLowerCase() === normalized ||
        aircraft.label.toLowerCase() === normalized
    ) || aircraftCatalog[0]
  );
};

const buildSeatMap = (identifier, seatsToHold = 0) => {
  const aircraft = findAircraft(identifier);
  const seats = aircraft.cabins.flatMap((cabin) =>
    buildCabinSeats(cabin.cabinClass, cabin.rowStart, cabin.rowEnd, cabin.letters)
  );

  const clampedSeatsToHold = Math.max(0, Math.min(seatsToHold, seats.length));
  for (let index = seats.length - clampedSeatsToHold; index < seats.length; index += 1) {
    if (seats[index]) {
      seats[index].status = 'held';
    }
  }

  return {
    aircraftCode: aircraft.code,
    aircraftLabel: aircraft.label,
    totalSeats: seats.length,
    seatMap: seats,
  };
};

module.exports = {
  aircraftCatalog,
  findAircraft,
  buildSeatMap,
};
