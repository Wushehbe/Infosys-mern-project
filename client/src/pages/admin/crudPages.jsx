import CrudPage from "./CrudPage";
import { fmtDateTime } from "./adminApi";

export const AdminAircraft = () => (
  <CrudPage
    title="Aircraft Management"
    endpoint="/aircraft"
    fields={[
      { name: "aircraftId", label: "Aircraft ID" },
      { name: "model", label: "Model" },
      { name: "manufacturer", label: "Manufacturer", required: false },
      { name: "capacity", label: "Seating capacity", type: "number" },
      { name: "status", label: "Status", options: ["Available", "In Service", "Under Maintenance"] },
    ]}
    columns={[
      { key: "aircraftId", label: "Aircraft ID" },
      { key: "model", label: "Model" },
      { key: "manufacturer", label: "Manufacturer" },
      { key: "capacity", label: "Capacity" },
      { key: "status", label: "Status" },
    ]}
  />
);

export const AdminAirports = () => (
  <CrudPage
    title="Airports"
    endpoint="/airports"
    fields={[
      { name: "code", label: "Code (e.g. DEL)" },
      { name: "name", label: "Airport name" },
      { name: "city", label: "City" },
      { name: "country", label: "Country" },
    ]}
    columns={[
      { key: "code", label: "Code" },
      { key: "name", label: "Name" },
      { key: "city", label: "City" },
      { key: "country", label: "Country" },
    ]}
  />
);

export const AdminRoutes = () => (
  <CrudPage
    title="Routes"
    endpoint="/routes"
    fields={[
      { name: "from", label: "From" },
      { name: "to", label: "To" },
      { name: "distanceKm", label: "Distance (km)", type: "number" },
    ]}
    columns={[
      { key: "from", label: "From" },
      { key: "to", label: "To" },
      { key: "distanceKm", label: "Distance (km)" },
    ]}
  />
);

export const AdminNotifications = () => (
  <CrudPage
    title="Notifications"
    endpoint="/notifications"
    noEdit
    fields={[
      { name: "title", label: "Title" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "recipient", label: "Send to", options: ["All Passengers", "All Admins"] },
    ]}
    columns={[
      { key: "title", label: "Title" },
      { key: "message", label: "Message" },
      { key: "recipient", label: "Recipient" },
      { label: "Date", render: (r) => fmtDateTime(r.createdAt) },
      { key: "status", label: "Status" },
    ]}
  />
);