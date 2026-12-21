// Only turns values into text for the pages.
// The service schedule itself is worked out on the server (GET /schedule/:email).

export const STATUS_CLASS={
    "Overdue":"status-badge overdue",
    "Due soon":"status-badge due",
    "On track":"status-badge ok"
};

export const formatDate=(date)=>
    new Date(date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});

export const formatKm=(km)=>`${Number(km||0).toLocaleString()} km`;

export const formatCost=(cost)=>`OMR ${Number(cost||0).toFixed(3)}`;

export const intervalText=(type)=>{
    const parts=[];
    if(type.intervalKm) parts.push(formatKm(type.intervalKm));
    if(type.intervalMonths) parts.push(`${type.intervalMonths} months`);
    return parts.join(" or ");
}

// Short label for a badge: "22 Oct" this year, "Jan 2027" later, or "at 96,400 km"
export const dueLabel=(item)=>{
    if(item.dueDate){
        const d=new Date(item.dueDate);
        return d.getFullYear()===new Date().getFullYear()
            ? d.toLocaleDateString("en-GB",{day:"numeric",month:"short"})
            : d.toLocaleDateString("en-GB",{month:"short",year:"numeric"});
    }
    return `at ${formatKm(item.dueKm)}`;
}

// Longer text: "22 Oct 2026" or "at 96,400 km"
export const dueText=(item)=>item.dueDate?formatDate(item.dueDate):`at ${formatKm(item.dueKm)}`;
