import React, { useEffect, useMemo, useState } from "react";
import { Navbar } from "../../components/Navbar";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { Shield, UserRound, GraduationCap, Search } from "lucide-react";

interface AdminUser {
    id: number;
    username: string;
    displayName?: string;
    role: string;
    xp?: number;
    level?: number;
    createdAt?: string;
}

export const UserManagement: React.FC = () => {
    const { token, user: currentUsername } = useAuth();
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [savingByUserId, setSavingByUserId] = useState<Record<number, boolean>>({});

    const filteredUsers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return users.filter((candidate) => {
            const matchesRole = roleFilter === "ALL" || candidate.role === roleFilter;
            const matchesSearch =
                query.length === 0 ||
                candidate.username.toLowerCase().includes(query) ||
                (candidate.displayName ?? "").toLowerCase().includes(query) ||
                candidate.role.toLowerCase().includes(query);

            return matchesRole && matchesSearch;
        });
    }, [users, searchTerm, roleFilter]);

    const educatorCount = useMemo(
        () => users.filter((candidate) => candidate.role === "EDUCATOR").length,
        [users]
    );

    const refreshUsers = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        setError(null);
        try {
            const result = await api.get("/admin/users", token);
            setUsers(Array.isArray(result) ? result : []);
        } catch (fetchError) {
            const message = fetchError instanceof Error ? fetchError.message : "Failed to load users";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void refreshUsers();
    }, [token]);

    const updateRole = async (userId: number, role: "USER" | "EDUCATOR") => {
        if (!token) return;

        setSavingByUserId((previous) => ({ ...previous, [userId]: true }));
        setError(null);

        try {
            const updated = await api.put(`/admin/users/${userId}/role`, { role }, token);
            setUsers((previous) =>
                previous.map((candidate) =>
                    candidate.id === userId ? { ...candidate, role: updated.role ?? role } : candidate
                )
            );
        } catch (updateError) {
            const message = updateError instanceof Error ? updateError.message : "Failed to update role";
            setError(message);
        } finally {
            setSavingByUserId((previous) => ({ ...previous, [userId]: false }));
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-primary-light/10 to-secondary-light/10">
            <Navbar />

            <div className="container mx-auto px-4 py-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Admin User Management</h1>
                        <p className="text-gray-600 mt-1">Promote users to educator and manage access roles.</p>
                    </div>

                    <Button variant="secondary" onClick={() => void refreshUsers()} loading={loading}>
                        Refresh
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Total Users</p>
                                <p className="text-2xl font-bold text-gray-800">{users.length}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-primary-light/20">
                                <UserRound className="w-6 h-6 text-primary" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Educators</p>
                                <p className="text-2xl font-bold text-gray-800">{educatorCount}</p>
                            </div>
                            <div className="p-3 rounded-xl bg-secondary-light/20">
                                <GraduationCap className="w-6 h-6 text-secondary" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Admins</p>
                                <p className="text-2xl font-bold text-gray-800">
                                    {users.filter((candidate) => candidate.role === "ADMIN").length}
                                </p>
                            </div>
                            <div className="p-3 rounded-xl bg-accent-light/40">
                                <Shield className="w-6 h-6 text-accent-dark" />
                            </div>
                        </div>
                    </Card>
                </div>

                <Card className="p-4">
                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_180px_auto] gap-3 items-end">
                        <Input
                            label="Search users"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            icon={<Search className="w-5 h-5" />}
                            placeholder="Search by name, username, or role"
                            className="text-sm"
                        />

                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-2">Role Filter</label>
                            <select
                                value={roleFilter}
                                onChange={(event) => setRoleFilter(event.target.value)}
                                className="w-full rounded-xl border-2 border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-primary"
                            >
                                <option value="ALL">All Roles</option>
                                <option value="ADMIN">Admin</option>
                                <option value="EDUCATOR">Educator</option>
                                <option value="USER">User</option>
                                <option value="COMMUNITY_PARTNER">Community Partner</option>
                            </select>
                        </div>

                        <Button
                            size="sm"
                            variant="accent"
                            onClick={() => {
                                setSearchTerm("");
                                setRoleFilter("ALL");
                            }}
                        >
                            Clear Filters
                        </Button>
                    </div>

                    <p className="text-xs text-gray-500">
                        Showing {filteredUsers.length} of {users.length} users
                    </p>
                </Card>

                <Card className="p-0 overflow-hidden">
                    {loading ? (
                        <div className="p-6 text-gray-600">Loading users...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-sm font-semibold text-gray-700">User</th>
                                        <th className="px-4 py-3 text-sm font-semibold text-gray-700">Role</th>
                                        <th className="px-4 py-3 text-sm font-semibold text-gray-700">Progress</th>
                                        <th className="px-4 py-3 text-sm font-semibold text-gray-700 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((candidate) => {
                                        const isSelf = currentUsername === candidate.username;
                                        const saving = Boolean(savingByUserId[candidate.id]);
                                        const isEducator = candidate.role === "EDUCATOR";

                                        return (
                                            <tr key={candidate.id} className="border-b border-gray-100 hover:bg-gray-50/70">
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-gray-800">
                                                        {candidate.displayName || candidate.username}
                                                    </p>
                                                    <p className="text-xs text-gray-500">@{candidate.username}</p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                                                            candidate.role === "ADMIN"
                                                                ? "bg-accent-light/70 text-accent-dark"
                                                                : candidate.role === "EDUCATOR"
                                                                    ? "bg-secondary-light/30 text-secondary-dark"
                                                                    : "bg-primary-light/20 text-primary-dark"
                                                        }`}
                                                    >
                                                        {candidate.role}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-600">
                                                    XP {candidate.xp ?? 0} | Lvl {candidate.level ?? 1}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex justify-end gap-2">
                                                        {isEducator ? (
                                                            <Button
                                                                size="sm"
                                                                variant="secondary"
                                                                onClick={() => void updateRole(candidate.id, "USER")}
                                                                disabled={saving || isSelf || candidate.role === "ADMIN"}
                                                                loading={saving}
                                                            >
                                                                Set User
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                size="sm"
                                                                variant="primary"
                                                                onClick={() => void updateRole(candidate.id, "EDUCATOR")}
                                                                disabled={saving || isSelf || candidate.role === "ADMIN"}
                                                                loading={saving}
                                                            >
                                                                Make Educator
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>

                            {!loading && filteredUsers.length === 0 && (
                                <div className="px-4 py-8 text-center text-gray-500">
                                    No users match the current filters.
                                </div>
                            )}
                        </div>
                    )}
                </Card>

                {error && (
                    <Card className="p-4 border border-danger-light bg-danger-light/20">
                        <p className="text-danger-dark text-sm font-medium">{error}</p>
                    </Card>
                )}
            </div>
        </div>
    );
};
