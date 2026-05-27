const pool = require('../config/db');

// 1. Get All Biodata (Nama, Tempat & Tanggal Lahir, Posisi yang dilamar)
const getAllBiodata = async (req, res) => {
  if (!pool) return res.status(500).json({ error: 'Database tidak terkoneksi' });

  try {
    const result = await pool.query(
      'SELECT id, nama, tempat_lahir, tanggal_lahir, posisi_dilamar FROM biodata ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching all biodata:', error.message);
    res.status(500).json({ error: 'Gagal mengambil data biodata: ' + error.message });
  }
};

// 2. Get Full Biodata Detail (with child tables)
const getBiodataDetail = async (req, res) => {
  const { id } = req.params;
  if (!pool) return res.status(500).json({ error: 'Database tidak terkoneksi' });

  try {
    // Fetch main biodata row
    const bioResult = await pool.query('SELECT * FROM biodata WHERE id = $1', [id]);
    if (bioResult.rows.length === 0) {
      return res.status(404).json({ error: 'Biodata tidak ditemukan' });
    }
    const biodata = bioResult.rows[0];

    // Fetch related tables
    const eduResult = await pool.query('SELECT * FROM pendidikan_terakhir WHERE biodata_id = $1 ORDER BY id ASC', [id]);
    const trainingResult = await pool.query('SELECT * FROM riwayat_pelatihan WHERE biodata_id = $1 ORDER BY id ASC', [id]);
    const jobResult = await pool.query('SELECT * FROM riwayat_pekerjaan WHERE biodata_id = $1 ORDER BY id ASC', [id]);
    const skillResult = await pool.query('SELECT * FROM skills WHERE biodata_id = $1 ORDER BY id ASC', [id]);

    res.json({
      ...biodata,
      pendidikan: eduResult.rows,
      pelatihan: trainingResult.rows,
      pekerjaan: jobResult.rows,
      skills: skillResult.rows
    });
  } catch (error) {
    console.error('Error fetching biodata detail:', error.message);
    res.status(500).json({ error: 'Gagal mengambil detail biodata: ' + error.message });
  }
};

// 3. Update Biodata (Using a Transaction)
const updateBiodata = async (req, res) => {
  const { id } = req.params;
  const {
    posisi_dilamar, nama, no_ktp, tempat_lahir, tanggal_lahir, jenis_kelamin,
    agama, golongan_darah, status, alamat_ktp, alamat_tinggal, email, no_telp,
    orang_terdekat_dihubungi, bersedia_ditempatkan, penghasilan_yang_diharapkan,
    pendidikan = [], pelatihan = [], pekerjaan = [], skills = []
  } = req.body;

  if (!pool) return res.status(500).json({ error: 'Database tidak terkoneksi' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Update main biodata
    const updateBioQuery = `
      UPDATE biodata SET 
        posisi_dilamar = $1, nama = $2, no_ktp = $3, tempat_lahir = $4, tanggal_lahir = $5,
        jenis_kelamin = $6, agama = $7, golongan_darah = $8, status = $9, alamat_ktp = $10,
        alamat_tinggal = $11, email = $12, no_telp = $13, orang_terdekat_dihubungi = $14,
        bersedia_ditempatkan = $15, penghasilan_yang_diharapkan = $16
      WHERE id = $17
    `;
    const bioValues = [
      posisi_dilamar, nama, no_ktp, tempat_lahir, tanggal_lahir, jenis_kelamin,
      agama, golongan_darah, status, alamat_ktp, alamat_tinggal, email, no_telp,
      orang_terdekat_dihubungi, bersedia_ditempatkan, penghasilan_yang_diharapkan,
      id
    ];
    await client.query(updateBioQuery, bioValues);

    // 2. Delete existing child records and insert updated lists
    // Pendidikan
    await client.query('DELETE FROM pendidikan_terakhir WHERE biodata_id = $1', [id]);
    for (const edu of pendidikan) {
      await client.query(
        'INSERT INTO pendidikan_terakhir (biodata_id, jenjang_pendidikan, nama_institusi_akademik, jurusan, tahun_lulus, ipk) VALUES ($1, $2, $3, $4, $5, $6)',
        [id, edu.jenjang_pendidikan, edu.nama_institusi_akademik, edu.jurusan, edu.tahun_lulus, edu.ipk]
      );
    }

    // Pelatihan
    await client.query('DELETE FROM riwayat_pelatihan WHERE biodata_id = $1', [id]);
    for (const tr of pelatihan) {
      await client.query(
        'INSERT INTO riwayat_pelatihan (biodata_id, nama_kursus_seminar, sertifikat, tahun) VALUES ($1, $2, $3, $4)',
        [id, tr.nama_kursus_seminar, tr.sertifikat, tr.tahun]
      );
    }

    // Pekerjaan
    await client.query('DELETE FROM riwayat_pekerjaan WHERE biodata_id = $1', [id]);
    for (const job of pekerjaan) {
      await client.query(
        'INSERT INTO riwayat_pekerjaan (biodata_id, nama_perusahaan, posisi_terakhir, pendapatan_terakhir, tahun) VALUES ($1, $2, $3, $4, $5)',
        [id, job.nama_perusahaan, job.posisi_terakhir, job.pendapatan_terakhir, job.tahun]
      );
    }

    // Skills
    await client.query('DELETE FROM skills WHERE biodata_id = $1', [id]);
    for (const sk of skills) {
      await client.query(
        'INSERT INTO skills (biodata_id, nama_keahlian) VALUES ($1, $2)',
        [id, sk.nama_keahlian]
      );
    }

    await client.query('COMMIT');
    res.json({ message: 'Biodata berhasil diperbarui' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating biodata:', error.message);
    res.status(500).json({ error: 'Gagal memperbarui biodata: ' + error.message });
  } finally {
    client.release();
  }
};

// 4. Delete Biodata (Cascades automatically to child tables)
const deleteBiodata = async (req, res) => {
  const { id } = req.params;
  if (!pool) return res.status(500).json({ error: 'Database tidak terkoneksi' });

  try {
    const result = await pool.query('DELETE FROM biodata WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Biodata tidak ditemukan' });
    }
    res.json({ message: 'Biodata berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting biodata:', error.message);
    res.status(500).json({ error: 'Gagal menghapus biodata: ' + error.message });
  }
};

module.exports = {
  getAllBiodata,
  getBiodataDetail,
  updateBiodata,
  deleteBiodata
};
