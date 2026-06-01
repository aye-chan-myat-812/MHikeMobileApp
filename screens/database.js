import * as SQLite from "expo-sqlite";

let db = null;

export const initDB = async () => {
  try {
    db = await SQLite.openDatabaseAsync("hikedb.db");
    console.log("DB opened!");
  } catch (error) {
    console.log("DB open error.", error);
  }
  return db;
};

export const initTable = async () => {
  const database = await initDB();
  try {
    await database.execAsync(`create table if not exists hikes(
            id integer primary key autoincrement,
            name text not null,
            location text not null,
            hike_date text not null,
            start_time text not null,
            est_duration text not null,
            parking text not null,
            difficulty_lvl text not null,
            length text not null,
            description text 
            )`);

    console.log("Init Table Success!");
  } catch (error) {
    console.error("Init Table error:", error);
  }
};

export const insertHike = async (
  name,
  location,
  hike_date,
  start_time,
  est_duration,
  parking,
  difficulty_lvl,
  length,
  description
) => {
  const database = await initDB();
  try {
    await database.runAsync(
      "insert into hikes(name,location,hike_date,start_time,est_duration,parking,difficulty_lvl,length,description) values(?,?,?,?,?,?,?,?,?)",
      [
        name,
        location,
        hike_date,
        start_time,
        est_duration,
        parking,
        difficulty_lvl,
        length,
        description,
      ]
    );
    console.log("Inserting Hike record Success!");
  } catch (error) {
    console.error("Insertion error:", error);
  }
}; //insertHike

export const getAllHikes = async () => {
  const database = await initDB();
  try {
    const hikes = await database.getAllAsync("select * from hikes");
    console.log("Select all Hikes:", hikes);
    return hikes;
  } catch (error) {
    console.error("Selected all error:", error);
    return;
  }
}; //getAll

export const editHike = async (
  id,
  name,
  location,
  hike_date,
  start_time,
  est_duration,
  parking,
  difficulty_lvl,
  length,
  description
) => {
  const database = await initDB();
  try {
    await database.runAsync(
      "update hikes set name=?,location=?,hike_date=?,start_time=?,est_duration=?,parking=?,difficulty_lvl=?,length=?,description=? where id=?",
      [
        name,
        location,
        hike_date,
        start_time,
        est_duration,
        parking,
        difficulty_lvl,
        length,
        description,
        id,
      ]
    );
    console.log("Edited Hike Successfully!");
  } catch (error) {
    console.error("Editing error:", error);
  }
}; //editHike

export const deleteHike = async (id) => {
  const database = await initDB();
  try {
    await database.runAsync("delete from hikes where id=?", [id]);
    console.log("Deleted Hike Successfully!");
  } catch (error) {
    console.error("Deletion error:", error);
  }
}; //deleteHike
