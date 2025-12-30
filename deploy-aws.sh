#!/bin/bash

# SpecSmart AWS Deployment Script

echo "🚀 Starting SpecSmart deployment to AWS..."

# Variables
REGION="us-east-1"
INSTANCE_TYPE="t3.medium"  # Use t3.large or g4dn.xlarge for GPU
KEY_NAME="specmart-key"
SECURITY_GROUP="specmart-sg"

# Create security group
echo "📡 Creating security group..."
aws ec2 create-security-group \
    --group-name $SECURITY_GROUP \
    --description "Security group for SpecSmart application" \
    --region $REGION

# Add inbound rules
aws ec2 authorize-security-group-ingress \
    --group-name $SECURITY_GROUP \
    --protocol tcp \
    --port 22 \
    --cidr 0.0.0.0/0 \
    --region $REGION

aws ec2 authorize-security-group-ingress \
    --group-name $SECURITY_GROUP \
    --protocol tcp \
    --port 8000 \
    --cidr 0.0.0.0/0 \
    --region $REGION

aws ec2 authorize-security-group-ingress \
    --group-name $SECURITY_GROUP \
    --protocol tcp \
    --port 3000 \
    --cidr 0.0.0.0/0 \
    --region $REGION

# Launch EC2 instance
echo "🖥️ Launching EC2 instance..."
INSTANCE_ID=$(aws ec2 run-instances \
    --image-id ami-0c02fb55956c7d316 \
    --count 1 \
    --instance-type $INSTANCE_TYPE \
    --key-name $KEY_NAME \
    --security-groups $SECURITY_GROUP \
    --region $REGION \
    --query 'Instances[0].InstanceId' \
    --output text)

echo "Instance ID: $INSTANCE_ID"

# Wait for instance to be running
echo "⏳ Waiting for instance to be running..."
aws ec2 wait instance-running --instance-ids $INSTANCE_ID --region $REGION

# Get public IP
PUBLIC_IP=$(aws ec2 describe-instances \
    --instance-ids $INSTANCE_ID \
    --region $REGION \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text)

echo "✅ Instance is running at: $PUBLIC_IP"

# Create user data script for automatic setup
cat > user-data.sh << 'EOF'
#!/bin/bash
yum update -y
yum install -y python3 python3-pip nodejs npm git

# Clone repository (replace with your repo)
cd /home/ec2-user
git clone https://github.com/yourusername/specmart.git
cd specmart

# Setup backend
cd backend
pip3 install -r requirements.txt
nohup python3 main.py > backend.log 2>&1 &

# Setup frontend
cd ../frontend
npm install
npm run build
nohup npm start > frontend.log 2>&1 &

echo "SpecSmart deployed successfully!"
EOF

echo "📋 Deployment completed!"
echo "🌐 Frontend: http://$PUBLIC_IP:3000"
echo "🔧 Backend API: http://$PUBLIC_IP:8000"
echo "📝 SSH: ssh -i $KEY_NAME.pem ec2-user@$PUBLIC_IP"