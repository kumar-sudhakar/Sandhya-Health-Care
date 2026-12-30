
import {
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
} from "lucide-react";

const Dashboard = () => {
    const stats = [
        {
            title: "Total Bookings",
            value: "0",
            icon: CalendarDays,
            color: "bg-blue-100 text-blue-600",
        },
        {
            title: "Pending Requests",
            value: "0",
            icon: Clock,
            color: "bg-amber-100 text-amber-600",
        },
        {
            title: "Approved Bookings",
            value: "0",
            icon: CheckCircle,
            color: "bg-green-100 text-green-600",
        },
        {
            title: "Rejected Bookings",
            value: "0",
            icon: XCircle,
            color: "bg-red-100 text-red-600",
        },
    ];

    return (
        <div className="space-y-8">

            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Dashboard
                </h1>
                <p className="text-slate-500 mt-2">
                    Welcome to Sandhya Health Care Admin Panel.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="bg-white rounded-xl p-6 shadow-sm border border-slate-100"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        {stat.title}
                                    </p>
                                    <h2 className="text-3xl font-bold text-slate-800 mt-3">
                                        {stat.value}
                                    </h2>
                                </div>

                                <div className={`p-3 rounded-xl ${stat.color}`}>
                                    <Icon size={25} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-800 mb-2">
                    Welcome to Your Admin Dashboard
                </h2>

                <p className="text-slate-500 leading-relaxed">
                    From here, you will be able to manage customer bookings,
                    review service requests, and maintain the healthcare
                    services displayed on your website.
                </p>
            </div>

        </div>
    );
};

export default Dashboard;
