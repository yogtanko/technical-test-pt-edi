import { useState, useEffect } from "react";

// Formatting helpers
const formatRupiah = (val) => {
  if (!val) return "";
  const numbers = val.toString().replace(/\D/g, "");
  if (!numbers) return "";
  const formatted = new Intl.NumberFormat("id-ID").format(numbers);
  return `Rp. ${formatted}`;
};

function AdminPanel({ apiService }) {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected candidate for detail view / edit
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState(null);

  const currentYear = new Date().getFullYear();
  const yearsList = Array.from(
    new Array(60),
    (val, index) => currentYear - index,
  );

  // Load all candidates for the list
  const loadCandidates = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiService.getAllBiodata();
      setCandidates(data);
    } catch (err) {
      setError(err.message || "Gagal mengambil list biodata");
    } finally {
      setLoading(false);
    }
  };

  // Compute filtered list based on search query
  const filteredCandidates = candidates.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const namaMatch = c.nama?.toLowerCase().includes(q);
    const posisiMatch = c.posisi_dilamar?.toLowerCase().includes(q);
    const eduList = c.pendidikan || [];
    const lastEdu = eduList.length ? eduList[eduList.length - 1] : {};
    const pendidikanMatch = (lastEdu.jenjang_pendidikan || "")
      .toLowerCase()
      .includes(q);
    return namaMatch || posisiMatch || pendidikanMatch;
  });

  useEffect(() => {
    loadCandidates();
  }, []);

  // Load candidate full details into the form
  const handleViewDetail = async (id) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const data = await apiService.getBiodataDetail(id);
      // Format the date properly for date input (YYYY-MM-DD)
      if (data.tanggal_lahir) {
        data.tanggal_lahir = new Date(data.tanggal_lahir)
          .toISOString()
          .split("T")[0];
      }
      setSelectedId(id);
      setFormData(data);
    } catch (err) {
      setError(err.message || "Gagal mengambil detail biodata");
    } finally {
      setLoading(false);
    }
  };

  // Handle main inputs change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Helper arrays update functions
  const handleChildArrayChange = (table, index, field, value) => {
    setFormData((prev) => {
      const updatedList = [...prev[table]];
      updatedList[index] = {
        ...updatedList[index],
        [field]: value,
      };
      return { ...prev, [table]: updatedList };
    });
  };

  const addChildArrayRow = (table, defaultRow) => {
    setFormData((prev) => ({
      ...prev,
      [table]: [...(prev[table] || []), defaultRow],
    }));
  };

  const removeChildArrayRow = (table, index) => {
    setFormData((prev) => ({
      ...prev,
      [table]: prev[table].filter((_, i) => i !== index),
    }));
  };

  // Handle Save
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // --- Validations ---
    // 1. KTP: 16 digits numeric
    const ktpRegex = /^\d{16}$/;
    if (!ktpRegex.test(formData.no_ktp)) {
      setError("No. KTP harus berupa angka dan tepat 16 digit.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 2. No Telepon: must start with 08 and be 10-13 digits
    const phoneRegex = /^08\d{8,11}$/;
    if (!phoneRegex.test(formData.no_telp)) {
      setError(
        "No. Telepon harus diawali dengan angka 08 dan memiliki panjang 10 sampai 13 digit.",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 3. Kontak Darurat: must start with 08 and be 10-13 digits (if filled)
    if (
      formData.orang_terdekat_dihubungi &&
      !phoneRegex.test(formData.orang_terdekat_dihubungi)
    ) {
      setError(
        "Kontak Darurat (No. HP Orang Terdekat) harus diawali dengan angka 08 dan memiliki panjang 10 sampai 13 digit.",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setLoading(true);
    try {
      await apiService.updateBiodata(selectedId, formData);
      setSuccess("Biodata berhasil diperbarui!");
      loadCandidates();
      setSelectedId(null);
      setFormData(null);
    } catch (err) {
      setError(err.message || "Gagal memperbarui biodata");
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data biodata ini?"))
      return;
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await apiService.deleteBiodata(id);
      setSuccess("Biodata berhasil dihapus!");
      if (selectedId === id) {
        setSelectedId(null);
        setFormData(null);
      }
      loadCandidates();
    } catch (err) {
      setError(err.message || "Gagal menghapus biodata");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      {error && <div className="alert-message error">{error}</div>}
      {success && <div className="alert-message success">{success}</div>}

      {!formData ? (
        // TABLE VIEW
        <div className="table-container">
          <div className="table-header-row">
            <h3>Daftar Calon Pelamar</h3>
            <button
              className="btn-secondary"
              onClick={loadCandidates}
              disabled={loading}
            >
              Refresh Data
            </button>
          </div>
          <div
            className="search-bar"
            style={{ marginTop: "10px", marginBottom: "10px" }}
          >
            <input
              type="text"
              placeholder="Cari Nama atau Posisi"
              value={searchQuery}
              onChange={handleSearchChange}
              className="search-input"
              style={{ padding: "6px", width: "100%", maxWidth: "300px" }}
            />
          </div>

          <table className="candidate-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Tempat &amp; Tanggal Lahir</th>
                <th>Posisi Dilamar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {candidates.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-row">
                    Tidak ada data pelamar tersedia.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.nama}</strong>
                    </td>
                    <td>
                      {c.tempat_lahir},{" "}
                      {new Date(c.tanggal_lahir).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </td>
                    <td>{c.posisi_dilamar}</td>
                    <td className="actions-cell">
                      <button
                        className="btn-secondary btn-sm"
                        onClick={() => handleViewDetail(c.id)}
                      >
                        Edit / Detail
                      </button>
                      <button
                        className="btn-danger btn-sm"
                        onClick={() => handleDelete(c.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        // FORM EDITOR VIEW
        <div className="form-container">
          <div className="form-header-row">
            <h3>Edit Detail Biodata: {formData.nama}</h3>
            <button
              className="btn-secondary"
              onClick={() => {
                setSelectedId(null);
                setFormData(null);
              }}
            >
              Kembali ke Daftar
            </button>
          </div>

          <form onSubmit={handleSave} className="biodata-form">
            {/* Section 1: Informasi Pribadi */}
            <div className="form-section">
              <h4>1. Informasi Pribadi</h4>
              <div className="form-grid">
                <div className="form-group">
                  <label>Nama Lengkap</label>
                  <input
                    type="text"
                    name="nama"
                    placeholder="ex: Budi Santoso"
                    value={formData.nama || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Posisi Yang Dilamar</label>
                  <input
                    type="text"
                    name="posisi_dilamar"
                    placeholder="ex: Senior Programmer"
                    value={formData.posisi_dilamar || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>No. KTP (16 Digit)</label>
                  <input
                    type="text"
                    name="no_ktp"
                    maxLength="16"
                    placeholder="ex: 3273012345670001"
                    value={formData.no_ktp || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({ ...prev, no_ktp: val }));
                    }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Tempat Lahir</label>
                  <input
                    type="text"
                    name="tempat_lahir"
                    placeholder="ex: Bandung"
                    value={formData.tempat_lahir || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Tanggal Lahir</label>
                  <input
                    type="date"
                    name="tanggal_lahir"
                    value={formData.tanggal_lahir || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Jenis Kelamin</label>
                  <select
                    name="jenis_kelamin"
                    value={formData.jenis_kelamin || "Laki-laki"}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Agama</label>
                  <select
                    name="agama"
                    value={formData.agama || "Islam"}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Islam">Islam</option>
                    <option value="Kristen">Kristen</option>
                    <option value="Katolik">Katolik</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Buddha">Buddha</option>
                    <option value="Khonghucu">Khonghucu</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Golongan Darah</label>
                  <select
                    name="golongan_darah"
                    value={formData.golongan_darah || "A"}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status Pernikahan</label>
                  <select
                    name="status"
                    value={formData.status || "Belum Kawin"}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Belum Kawin">Belum Kawin</option>
                    <option value="Kawin">Kawin</option>
                    <option value="Cerai Hidup">Cerai Hidup</option>
                    <option value="Cerai Mati">Cerai Mati</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="ex: budi.santoso@email.com"
                    value={formData.email || ""}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>No. Telepon</label>
                  <input
                    type="text"
                    name="no_telp"
                    placeholder="ex: 081234567890"
                    value={formData.no_telp || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({ ...prev, no_telp: val }));
                    }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Kontak Darurat / HP Orang Terdekat</label>
                  <input
                    type="text"
                    name="orang_terdekat_dihubungi"
                    placeholder="ex: 081298765432"
                    value={formData.orang_terdekat_dihubungi || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({
                        ...prev,
                        orang_terdekat_dihubungi: val,
                      }));
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>Bersedia Ditempatkan Di Luar Kota</label>
                  <select
                    name="bersedia_ditempatkan"
                    value={formData.bersedia_ditempatkan || "Ya"}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Ya">Ya</option>
                    <option value="Tidak">Tidak</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Penghasilan Yang Diharapkan</label>
                  <input
                    type="text"
                    name="penghasilan_yang_diharapkan"
                    placeholder="ex: Rp. 10.000.000"
                    value={formatRupiah(formData.penghasilan_yang_diharapkan)}
                    onChange={(e) => {
                      const rawValue = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({
                        ...prev,
                        penghasilan_yang_diharapkan: rawValue,
                      }));
                    }}
                    required
                  />
                </div>
              </div>

              <div className="form-group full-width">
                <label>Alamat Sesuai KTP</label>
                <textarea
                  name="alamat_ktp"
                  placeholder="ex: Jl. Merdeka No. 10, Bandung"
                  value={formData.alamat_ktp || ""}
                  onChange={handleInputChange}
                  required
                  rows="2"
                ></textarea>
              </div>

              <div className="form-group full-width">
                <label>Alamat Tinggal Sekarang</label>
                <textarea
                  name="alamat_tinggal"
                  placeholder="ex: Jl. Keadilan No. 4, Jakarta"
                  value={formData.alamat_tinggal || ""}
                  onChange={handleInputChange}
                  required
                  rows="2"
                ></textarea>
              </div>
            </div>

            {/* Section 2: Pendidikan Terakhir */}
            <div className="form-section">
              <div className="section-title-row">
                <h4>2. Riwayat Pendidikan Terakhir</h4>
                <button
                  type="button"
                  className="btn-sm btn-secondary"
                  onClick={() =>
                    addChildArrayRow("pendidikan", {
                      jenjang_pendidikan: "S1",
                      nama_institusi_akademik: "",
                      jurusan: "",
                      tahun_lulus: currentYear,
                      ipk: 3.0,
                    })
                  }
                >
                  + Tambah Pendidikan
                </button>
              </div>

              {(formData.pendidikan || []).map((edu, idx) => (
                <div key={idx} className="sub-form-item">
                  <div className="form-grid-4">
                    <div className="form-group">
                      <label>Jenjang</label>
                      <input
                        type="text"
                        value={edu.jenjang_pendidikan || ""}
                        placeholder="ex: S1 / SMA"
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pendidikan",
                            idx,
                            "jenjang_pendidikan",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Nama Institusi / Kampus</label>
                      <input
                        type="text"
                        placeholder="ex: Universitas Indonesia"
                        value={edu.nama_institusi_akademik || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pendidikan",
                            idx,
                            "nama_institusi_akademik",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Jurusan</label>
                      <input
                        type="text"
                        placeholder="ex: Teknik Informatika"
                        value={edu.jurusan || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pendidikan",
                            idx,
                            "jurusan",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label>Tahun Lulus / IPK</label>
                      <div className="dual-inputs">
                        <select
                          value={edu.tahun_lulus || currentYear}
                          style={{ width: "60%" }}
                          onChange={(e) =>
                            handleChildArrayChange(
                              "pendidikan",
                              idx,
                              "tahun_lulus",
                              parseInt(e.target.value),
                            )
                          }
                          required
                        >
                          {yearsList.map((year) => (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={edu.ipk || 0.0}
                          style={{ width: "40%" }}
                          placeholder="ex: 3.50"
                          onChange={(e) =>
                            handleChildArrayChange(
                              "pendidikan",
                              idx,
                              "ipk",
                              parseFloat(e.target.value),
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-danger btn-sm remove-row-btn"
                    onClick={() => removeChildArrayRow("pendidikan", idx)}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            {/* Section 3: Riwayat Pelatihan */}
            <div className="form-section">
              <div className="section-title-row">
                <h4>3. Riwayat Kursus &amp; Seminar</h4>
                <button
                  type="button"
                  className="btn-sm btn-secondary"
                  onClick={() =>
                    addChildArrayRow("pelatihan", {
                      nama_kursus_seminar: "",
                      sertifikat: "Ada",
                      tahun: currentYear,
                    })
                  }
                >
                  + Tambah Pelatihan
                </button>
              </div>

              {(formData.pelatihan || []).map((tr, idx) => (
                <div key={idx} className="sub-form-item">
                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Nama Kursus / Seminar</label>
                      <input
                        type="text"
                        placeholder="ex: AWS Cloud Bootcamp"
                        value={tr.nama_kursus_seminar || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pelatihan",
                            idx,
                            "nama_kursus_seminar",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Sertifikat</label>
                      <select
                        value={tr.sertifikat || "Ada"}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pelatihan",
                            idx,
                            "sertifikat",
                            e.target.value,
                          )
                        }
                        required
                      >
                        <option value="Ada">Ada</option>
                        <option value="Tidak">Tidak</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Tahun Pelaksanaan</label>
                      <select
                        value={tr.tahun || currentYear}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pelatihan",
                            idx,
                            "tahun",
                            parseInt(e.target.value),
                          )
                        }
                        required
                      >
                        {yearsList.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-danger btn-sm remove-row-btn"
                    onClick={() => removeChildArrayRow("pelatihan", idx)}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            {/* Section 4: Riwayat Pekerjaan */}
            <div className="form-section">
              <div className="section-title-row">
                <h4>4. Riwayat Pekerjaan</h4>
                <button
                  type="button"
                  className="btn-sm btn-secondary"
                  onClick={() =>
                    addChildArrayRow("pekerjaan", {
                      nama_perusahaan: "",
                      posisi_terakhir: "",
                      pendapatan_terakhir: "",
                      tahun: "",
                    })
                  }
                >
                  + Tambah Pekerjaan
                </button>
              </div>

              {(formData.pekerjaan || []).map((job, idx) => (
                <div key={idx} className="sub-form-item">
                  <div className="form-grid-4">
                    <div className="form-group">
                      <label>Nama Perusahaan</label>
                      <input
                        type="text"
                        placeholder="ex: PT Solusi Digital"
                        value={job.nama_perusahaan || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pekerjaan",
                            idx,
                            "nama_perusahaan",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Posisi Terakhir</label>
                      <input
                        type="text"
                        placeholder="ex: Backend Engineer"
                        value={job.posisi_terakhir || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pekerjaan",
                            idx,
                            "posisi_terakhir",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Pendapatan Terakhir</label>
                      <input
                        type="text"
                        placeholder="ex: Rp. 8.000.000"
                        value={formatRupiah(job.pendapatan_terakhir)}
                        onChange={(e) => {
                          const rawVal = e.target.value.replace(/\D/g, "");
                          handleChildArrayChange(
                            "pekerjaan",
                            idx,
                            "pendapatan_terakhir",
                            rawVal,
                          );
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Tahun Kerja (misal: 2020 - 2023)</label>
                      <input
                        type="text"
                        placeholder="ex: 2020 - 2023"
                        value={job.tahun || ""}
                        onChange={(e) =>
                          handleChildArrayChange(
                            "pekerjaan",
                            idx,
                            "tahun",
                            e.target.value,
                          )
                        }
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-danger btn-sm remove-row-btn"
                    onClick={() => removeChildArrayRow("pekerjaan", idx)}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            {/* Section 5: Skills */}
            <div className="form-section">
              <div className="section-title-row">
                <h4>5. Keahlian &amp; Skill</h4>
                <button
                  type="button"
                  className="btn-sm btn-secondary"
                  onClick={() =>
                    addChildArrayRow("skills", { nama_keahlian: "" })
                  }
                >
                  + Tambah Skill
                </button>
              </div>

              <div className="skills-grid">
                {(formData.skills || []).map((sk, idx) => (
                  <div key={idx} className="skill-item">
                    <input
                      type="text"
                      value={sk.nama_keahlian || ""}
                      placeholder="ex: JavaScript"
                      onChange={(e) =>
                        handleChildArrayChange(
                          "skills",
                          idx,
                          "nama_keahlian",
                          e.target.value,
                        )
                      }
                      required
                    />
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => removeChildArrayRow("skills", idx)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSelectedId(null);
                  setFormData(null);
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
