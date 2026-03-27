from pymongo.mongo_client import MongoClient
uri = "mongodb://zoofly_admin:zDV7Ypd8JnQkp7pZ@ac-gcvlt2w-shard-00-00.eeyvrqc.mongodb.net:27017,ac-gcvlt2w-shard-00-01.eeyvrqc.mongodb.net:27017,ac-gcvlt2w-shard-00-02.eeyvrqc.mongodb.net:27017/?ssl=true&replicaSet=atlas-mch047-shard-0&authSource=admin&appName=Cluster0"
# Create a new client and connect to the server
client = MongoClient(uri)
# Send a ping to confirm a successful connection
try:
    client.admin.command('ping')
    print("Pinged your deployment. You successfully connected to MongoDB!")
except Exception as e:
    print(e)