const pool = require('../config/db');

// Get current logged-in user's biodata
const getUserBiodata = async (req, res) => {
  const userId = req.user.id;
  if (!pool) return res.status(500).json({ error: 'Database tidak terkoneksi' });

  try {
    const bioResult = await pool.query('SELECT * FROM biodata WHERE user_id = $1', [userId]);
    if (bioResult.rows.length === 0) {
      return res.json(null); // No biodata exists yet
    }
    const biodata = bioResult.rows[0];
    const id = biodata.id;

    // Fetch children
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
    console.error('Error fetching user biodata:', error.message);
    res.status(500).json({ error: 'Gagal mengambil data biodata: ' + error.message });
  }
};

// Create or update current logged-in user's biodata
const saveUserBiodata = async (req, res) => {
  const userId = req.user.id;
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

    // Check if biodata already exists for this user_id
    const checkExist = await client.query('SELECT id FROM biodata WHERE user_id = $1', [userId]);
    let biodataId;

    if (checkExist.rows.length > 0) {
      // UPDATE EXISTING BIODATA
      biodataId = checkExist.rows[0].id;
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
        biodataId
      ];
      await client.query(updateBioQuery, bioValues);
    } else {
      // INSERT NEW BIODATA
      const insertBioQuery = `
        INSERT INTO biodata (
          user_id, posisi_dilamar, nama, no_ktp, tempat_lahir, tanggal_lahir, 
          jenis_kelamin, agama, golongan_darah, status, alamat_ktp, alamat_tinggal, 
          email, no_telp, orang_terdekat_dihubungi, bersedia_ditempatkan, 
          penghasilan_yang_diharapkan
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING id;
      `;
      const bioValues = [
        userId, posisi_dilamar, nama, no_ktp, tempat_lahir, tanggal_lahir,
        jenis_kelamin, agama, golongan_darah, status, alamat_ktp, alamat_tinggal,
        email, no_telp, orang_terdekat_dihubungi, bersedia_ditempatkan,
        penghasilan_yang_diharapkan
      ];
      const insertResult = await client.query(insertBioQuery, bioValues);
      biodataId = insertResult.rows[0].id;
    }

    // Overwrite education
    await client.query('DELETE FROM pendidikan_terakhir WHERE biodata_id = $1', [biodataId]);
    for (const edu of pendidikan) {
      await client.query(
        'INSERT INTO pendidikan_terakhir (biodata_id, jenjang_pendidikan, nama_institusi_akademik, jurusan, tahun_lulus, ipk) VALUES ($1, $2, $3, $4, $5, $6)',
        [biodataId, edu.jenjang_pendidikan, edu.nama_institusi_akademik, edu.jurusan, edu.tahun_lulus, edu.ipk]
      );
    }

    // Overwrite training
    await client.query('DELETE FROM riwayat_pelatihan WHERE biodata_id = $1', [biodataId]);
    for (const tr of pelatihan) {
      await client.query(
        'INSERT INTO riwayat_pelatihan (biodata_id, nama_kursus_seminar, sertifikat, tahun) VALUES ($1, $2, $3, $4)',
        [biodataId, tr.nama_kursus_seminar, tr.sertifikat, tr.tahun]
      );
    }

    // Overwrite jobs
    await client.query('DELETE FROM riwayat_pekerjaan WHERE biodata_id = $1', [biodataId]);
    for (const job of pekerjaan) {
      await client.query(
        'INSERT INTO riwayat_pekerjaan (biodata_id, nama_perusahaan, posisi_terakhir, pendapatan_terakhir, tahun) VALUES ($1, $2, $3, $4, $5)',
        [biodataId, job.nama_perusahaan, job.posisi_terakhir, job.pendapatan_terakhir, job.tahun]
      );
    }

    // Overwrite skills
    await client.query('DELETE FROM skills WHERE biodata_id = $1', [biodataId]);
    for (const sk of skills) {
      await client.query(
        'INSERT INTO skills (biodata_id, nama_keahlian) VALUES ($1, $2)',
        [biodataId, sk.nama_keahlian]
      );
    }

    await client.query('COMMIT');
    res.json({ message: 'Biodata berhasil disimpan', id: biodataId });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error saving biodata:', error.message);
    res.status(500).json({ error: 'Gagal menyimpan biodata: ' + error.message });
  } finally {
    client.release();
  }
};

module.exports = {
  getUserBiodata,
  saveUserBiodata
};
