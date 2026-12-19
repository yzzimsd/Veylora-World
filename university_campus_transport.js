class UniversityCampusTransportSystem {
    constructor() {
        this.routes = {};
        this.reservations = {};
        this.parkingAreas = {};
        this.announcements = [];
    }

    addRoute(data) {
        if (!data || !data.id || !data.name ||
            !Array.isArray(data.stops) || data.stops.length < 2 ||
            !Number.isInteger(data.capacity) || data.capacity < 1) {
            return { success: false, message: "Invalid shuttle route." };
        }

        if (this.routes[data.id]) {
            return { success: false, message: "Route already exists." };
        }

        this.routes[data.id] = {
            id: data.id,
            name: data.name,
            stops: [...data.stops],
            capacity: data.capacity,
            departureTimes: data.departureTimes || [],
            reservations: [],
            status: "Active"
        };

        return { success: true };
    }

    getRoutes() {
        return Object.values(this.routes).map(route => ({
            ...route,
            stops: [...route.stops],
            departureTimes: [...route.departureTimes],
            reservations: [...route.reservations]
        }));
    }

    reserveShuttle(data) {
        if (!data || !data.id || !data.studentId ||
            !data.routeId || !data.departureTime ||
            !data.pickupStop || !data.dropoffStop) {
            return { success: false, message: "Complete reservation details." };
        }

        if (this.reservations[data.id]) {
            return { success: false, message: "Reservation already exists." };
        }

        const route = this.routes[data.routeId];

        if (!route || route.status !== "Active") {
            return { success: false, message: "Route unavailable." };
        }

        const pickupIndex = route.stops.indexOf(data.pickupStop);
        const dropoffIndex = route.stops.indexOf(data.dropoffStop);

        if (pickupIndex < 0 || dropoffIndex <= pickupIndex) {
            return { success: false, message: "Invalid pickup or drop-off stops." };
        }

        if (route.departureTimes.length &&
            !route.departureTimes.includes(data.departureTime)) {
            return { success: false, message: "Departure time unavailable." };
        }

        const alreadyReserved = route.reservations.some(id => {
            const reservation = this.reservations[id];
            return reservation &&
                reservation.studentId === data.studentId &&
                reservation.departureTime === data.departureTime &&
                reservation.status !== "Cancelled";
        });

        if (alreadyReserved) {
            return { success: false, message: "Student already has a reservation for this departure." };
        }

        const occupied = route.reservations.filter(id => {
            const reservation = this.reservations[id];
            return reservation &&
                reservation.departureTime === data.departureTime &&
                reservation.status !== "Cancelled";
        }).length;

        if (occupied >= route.capacity) {
            return { success: false, message: "Shuttle is full." };
        }

        const reservation = {
            id: data.id,
            studentId: data.studentId,
            routeId: data.routeId,
            departureTime: data.departureTime,
            pickupStop: data.pickupStop,
            dropoffStop: data.dropoffStop,
            status: "Reserved",
            createdAt: new Date().toISOString()
        };

        this.reservations[data.id] = reservation;
        route.reservations.push(data.id);

        return { success: true, reservation: { ...reservation } };
    }

    cancelReservation(reservationId, studentId) {
        const reservation = this.reservations[reservationId];

        if (!reservation || reservation.studentId !== studentId ||
            reservation.status !== "Reserved") {
            return { success: false, message: "Reservation cannot be cancelled." };
        }

        reservation.status = "Cancelled";

        return { success: true };
    }

    boardShuttle(reservationId, studentId) {
        const reservation = this.reservations[reservationId];

        if (!reservation || reservation.studentId !== studentId ||
            reservation.status !== "Reserved") {
            return { success: false, message: "Invalid reservation." };
        }

        reservation.status = "Boarded";
        reservation.boardedAt = new Date().toISOString();

        return { success: true };
    }

    completeTrip(reservationId, studentId) {
        const reservation = this.reservations[reservationId];

        if (!reservation || reservation.studentId !== studentId ||
            reservation.status !== "Boarded") {
            return { success: false, message: "Trip cannot be completed." };
        }

        reservation.status = "Completed";
        reservation.completedAt = new Date().toISOString();

        return { success: true };
    }

    addParkingArea(data) {
        if (!data || !data.id || !data.name ||
            !Number.isInteger(data.capacity) || data.capacity < 1) {
            return { success: false, message: "Invalid parking area." };
        }

        if (this.parkingAreas[data.id]) {
            return { success: false, message: "Parking area already exists." };
        }

        this.parkingAreas[data.id] = {
            id: data.id,
            name: data.name,
            type: data.type || "Car",
            capacity: data.capacity,
            parkedVehicles: []
        };

        return { success: true };
    }

    parkVehicle(data) {
        if (!data || !data.areaId || !data.vehicleId ||
            !data.studentId) {
            return { success: false, message: "Complete parking details." };
        }

        const area = this.parkingAreas[data.areaId];

        if (!area) {
            return { success: false, message: "Parking area not found." };
        }

        if (area.parkedVehicles.some(item =>
            item.vehicleId === data.vehicleId
        )) {
            return { success: false, message: "Vehicle already parked." };
        }

        if (area.parkedVehicles.length >= area.capacity) {
            return { success: false, message: "Parking area is full." };
        }

        area.parkedVehicles.push({
            vehicleId: data.vehicleId,
            studentId: data.studentId,
            parkedAt: new Date().toISOString()
        });

        return { success: true };
    }

    removeVehicle(areaId, vehicleId, studentId) {
        const area = this.parkingAreas[areaId];

        if (!area) {
            return { success: false, message: "Parking area not found." };
        }

        const index = area.parkedVehicles.findIndex(item =>
            item.vehicleId === vehicleId &&
            item.studentId === studentId
        );

        if (index === -1) {
            return { success: false, message: "Vehicle not found." };
        }

        area.parkedVehicles.splice(index, 1);

        return { success: true };
    }

    addAnnouncement(data) {
        if (!data || !data.title || !data.message) {
            return { success: false, message: "Complete announcement details." };
        }

        this.announcements.push({
            id: data.id || `transport_${Date.now()}`,
            title: data.title,
            message: data.message,
            createdAt: new Date().toISOString()
        });

        return { success: true };
    }

    getAnnouncements() {
        return this.announcements.map(item => ({ ...item }));
    }

    getStudentReservations(studentId) {
        return Object.values(this.reservations)
            .filter(item => item.studentId === studentId)
            .map(item => ({ ...item }));
    }

    getParkingAreas() {
        return Object.values(this.parkingAreas).map(area => ({
            ...area,
            parkedVehicles: area.parkedVehicles.map(item => ({ ...item }))
        }));
    }
}

window.UniversityCampusTransportSystem = UniversityCampusTransportSystem;
